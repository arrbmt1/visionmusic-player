package com.visionmusic.player;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Log;

import java.io.InputStream;

/**
 * Servico de primeiro plano do VisionMusic: mantem o processo vivo durante a
 * reproducao em segundo plano e exibe a notificacao de midia no estilo
 * MediaStyle, com controles (anterior / play-pause / proxima) e capa.
 *
 * Os comandos chegam por dois caminhos, ambos convertidos em eventos para o
 * JavaScript (que controla o mesmo audio do WebView):
 *   1. PendingIntent das acoes da propria notificacao (shade);
 *   2. MediaSession.Callback (controles da tela de bloqueio, Quick Settings
 *      e controles de midia do sistema), que e o caminho obrigatorio no
 *      Android moderno.
 *
 * O audio em si continua sendo o do WebView; este servico nao decodifica.
 */
public class PlaybackService extends Service {

    private static final String TAG = "VMPlayback";

    public static final String CHANNEL_ID = "visionmusic_playback";
    public static final int NOTIF_ID = 4242;

    public static final String A_INICIAR = "VM_INICIAR";
    public static final String A_ATUALIZAR = "VM_ATUALIZAR";
    public static final String A_PARAR = "VM_PARAR";
    public static final String A_PLAY = "VM_PLAY";
    public static final String A_PAUSE = "VM_PAUSE";
    public static final String A_PROX = "VM_PROX";
    public static final String A_ANT = "VM_ANT";

    public static final String EX_TITULO = "titulo";
    public static final String EX_ARTISTA = "artista";
    public static final String EX_TOCANDO = "tocando";
    public static final String EX_CAPA = "capa";
    public static final String EX_POS_MS = "posMs";
    public static final String EX_DUR_MS = "durMs";

    /** Verde principal da identidade visual (tema Floresta). */
    private static final int COR_MARCA = 0xFF7DDC6A;
    private static final int TAMANHO_CAPA = 512;

    private String titulo = "VisionMusic";
    private String artista = "";
    private boolean tocando = false;
    private long posMs = 0L;
    private long durMs = 0L;
    private String capaUriStr = "";

    private MediaSession sessao;
    private PowerManager.WakeLock wakeLock;
    private final Handler main = new Handler(Looper.getMainLooper());

    private Bitmap capaBitmap;
    private String capaCarregadaUri = "";
    private boolean carregandoCapa = false;
    private Bitmap capaFallback;

    @Override
    public void onCreate() {
        super.onCreate();
        criarCanal();
        sessao = new MediaSession(this, "VisionMusicPlayback");
        configurarCallback();
        try {
            @SuppressWarnings("deprecation")
            int flags = MediaSession.FLAG_HANDLES_MEDIA_BUTTONS
                    | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS;
            sessao.setFlags(flags);
        } catch (Throwable ignored) {}
        sessao.setSessionActivity(abrirApp());
        sessao.setPlaybackState(estadoInicial());
        sessao.setActive(true);
    }

    private PlaybackState estadoInicial() {
        return new PlaybackState.Builder()
                .setActions(acoesDisponiveis())
                .setState(PlaybackState.STATE_PAUSED, 0L, 0f)
                .build();
    }

    private long acoesDisponiveis() {
        return PlaybackState.ACTION_PLAY
                | PlaybackState.ACTION_PAUSE
                | PlaybackState.ACTION_SKIP_TO_NEXT
                | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                | PlaybackState.ACTION_SEEK_TO;
    }

    /**
     * Controles de midia do sistema (tela de bloqueio / Quick Settings /
     * botao de midia). Sem este callback, esses controles nao respondiam.
     */
    private void configurarCallback() {
        sessao.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                Log.i(TAG, "media session: play");
                receberComando("play", -1L);
            }

            @Override
            public void onPause() {
                Log.i(TAG, "media session: pause");
                receberComando("pause", -1L);
            }

            @Override
            public void onSkipToNext() {
                Log.i(TAG, "media session: next");
                receberComando("prox", -1L);
            }

            @Override
            public void onSkipToPrevious() {
                Log.i(TAG, "media session: previous");
                receberComando("ant", -1L);
            }

            @Override
            public void onSeekTo(long pos) {
                Log.i(TAG, "media session: seek " + pos);
                receberComando("seek", pos);
            }
        });
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String acao = intent != null ? intent.getAction() : A_INICIAR;

        if (intent != null) {
            if (intent.hasExtra(EX_TITULO)) titulo = intent.getStringExtra(EX_TITULO);
            if (intent.hasExtra(EX_ARTISTA)) artista = intent.getStringExtra(EX_ARTISTA);
            if (intent.hasExtra(EX_TOCANDO)) tocando = intent.getBooleanExtra(EX_TOCANDO, tocando);
            if (intent.hasExtra(EX_CAPA)) {
                String c = intent.getStringExtra(EX_CAPA);
                if (c != null) capaUriStr = c;
            }
            if (intent.hasExtra(EX_POS_MS)) posMs = intent.getLongExtra(EX_POS_MS, posMs);
            if (intent.hasExtra(EX_DUR_MS)) durMs = intent.getLongExtra(EX_DUR_MS, durMs);
        }

        if (A_PARAR.equals(acao)) {
            pararTudo();
            return START_NOT_STICKY;
        }

        // Garante o primeiro plano/notification sempre (inclusive para intents
        // de acao da notificacao apos o servico ter sido recriado).
        gerenciarWakeLock(tocando);
        carregarCapaSeNecessario();
        atualizarSessao();
        Notification notif = construirNotificacao();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID, notif,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, notif);
        }

        // Comandos que chegaram pelos botoes da propria notificacao (PendingIntent).
        if (A_PLAY.equals(acao)) {
            receberComando("play", -1L);
        } else if (A_PAUSE.equals(acao)) {
            receberComando("pause", -1L);
        } else if (A_PROX.equals(acao)) {
            receberComando("prox", -1L);
        } else if (A_ANT.equals(acao)) {
            receberComando("ant", -1L);
        }

        return START_STICKY;
    }

    /**
     * Fonte unica para comandos de controle: atualiza o estado nativo,
     * repassa ao JavaScript e recria a notificacao/MediaSession.
     *
     * @param seekMs quando acao == "seek", posicao em milissegundos; senao -1.
     */
    private void receberComando(String comando, long seekMs) {
        switch (comando) {
            case "play":
                tocando = true;
                PlaybackPlugin.enviarAcao("play");
                break;
            case "pause":
                tocando = false;
                PlaybackPlugin.enviarAcao("pause");
                break;
            case "prox":
                PlaybackPlugin.enviarAcao("prox");
                break;
            case "ant":
                PlaybackPlugin.enviarAcao("ant");
                break;
            case "seek":
                if (seekMs >= 0) {
                    posMs = seekMs;
                    PlaybackPlugin.enviarSeek(seekMs);
                }
                break;
            default:
                break;
        }
        gerenciarWakeLock(tocando);
        atualizarSessao();
        Notification n = construirNotificacao();
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null) {
            try { nm.notify(NOTIF_ID, n); } catch (Exception ignored) {}
        }
    }

    /** Mantem a CPU viva durante a reproducao com a tela apagada; libera na pausa. */
    private void gerenciarWakeLock(boolean ativar) {
        try {
            if (ativar) {
                if (wakeLock == null) {
                    PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                    if (pm != null) {
                        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,
                                "VisionMusic:playback");
                        wakeLock.setReferenceCounted(false);
                    }
                }
                if (wakeLock != null && !wakeLock.isHeld()) {
                    // Trava de seguranca de 6h; em uso normal e liberada na pausa/stop.
                    wakeLock.acquire(6L * 60L * 60L * 1000L);
                }
            } else if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {}
    }

    private void atualizarSessao() {
        if (sessao == null) return;

        MediaMetadata.Builder mb = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE,
                        titulo == null || titulo.isEmpty() ? "VisionMusic" : titulo)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, artista == null ? "" : artista);
        if (durMs > 0) mb.putLong(MediaMetadata.METADATA_KEY_DURATION, durMs);
        Bitmap art = capaBitmap != null ? capaBitmap : capaFallback();
        if (art != null) mb.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
        sessao.setMetadata(mb.build());

        int estado = tocando ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED;
        float velocidade = tocando ? 1f : 0f;
        PlaybackState pb = new PlaybackState.Builder()
                .setActions(acoesDisponiveis())
                .setState(estado, Math.max(0L, posMs), velocidade)
                .build();
        sessao.setPlaybackState(pb);
    }

    private Notification construirNotificacao() {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            b = new Notification.Builder(this, CHANNEL_ID);
        } else {
            b = new Notification.Builder(this);
        }

        Bitmap art = capaBitmap != null ? capaBitmap : capaFallback();

        b.setSmallIcon(R.drawable.ic_nota)
                .setContentTitle(titulo == null || titulo.isEmpty() ? "VisionMusic" : titulo)
                .setContentText(artista == null ? "" : artista)
                .setOngoing(tocando)
                .setShowWhen(false)
                .setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_TRANSPORT)
                .setColor(COR_MARCA)
                .setContentIntent(abrirApp());
        if (art != null) b.setLargeIcon(art);

        Notification.MediaStyle estilo = new Notification.MediaStyle();
        if (sessao != null) estilo.setMediaSession(sessao.getSessionToken());
        estilo.setShowActionsInCompactView(0, 1, 2);
        b.setStyle(estilo);

        b.addAction(R.drawable.ic_vm_prev, "Anterior", acaoPI(A_ANT));
        if (tocando) {
            b.addAction(R.drawable.ic_vm_pause, "Pausar", acaoPI(A_PAUSE));
        } else {
            b.addAction(R.drawable.ic_vm_play, "Tocar", acaoPI(A_PLAY));
        }
        b.addAction(R.drawable.ic_vm_next, "Próxima", acaoPI(A_PROX));

        return b.build();
    }

    private PendingIntent acaoPI(String acao) {
        Intent i = new Intent(this, PlaybackService.class).setAction(acao);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getService(this, acao.hashCode(), i, flags);
    }

    private PendingIntent abrirApp() {
        Intent i = new Intent(this, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, 0, i, flags);
    }

    private void criarCanal() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel canal = new NotificationChannel(
                    CHANNEL_ID, "Reprodução de música",
                    NotificationManager.IMPORTANCE_LOW);
            canal.setDescription("Controles de reprodução do VisionMusic");
            canal.setShowBadge(false);
            try {
                canal.setLightColor(COR_MARCA);
            } catch (Throwable ignored) {}
            NotificationManager nm =
                    (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.createNotificationChannel(canal);
        }
    }

    // ------------------------------------------------------------------
    // Capa (album art) carregada do MediaStore em background
    // ------------------------------------------------------------------

    private void carregarCapaSeNecessario() {
        final String uriStr = capaUriStr;
        if (uriStr == null || uriStr.isEmpty()) return;
        if (uriStr.equals(capaCarregadaUri) || carregandoCapa) return;
        carregandoCapa = true;
        new Thread(() -> {
            Bitmap bmp = decodificarCapa(uriStr);
            main.post(() -> {
                carregandoCapa = false;
                capaCarregadaUri = uriStr;
                if (bmp != null) {
                    capaBitmap = bmp;
                    try {
                        atualizarSessao();
                        NotificationManager nm =
                                (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                        if (nm != null) nm.notify(NOTIF_ID, construirNotificacao());
                    } catch (Exception ignored) {}
                }
            });
        }, "VM-Capa").start();
    }

    private Bitmap decodificarCapa(String uriStr) {
        InputStream is = null;
        try {
            Uri uri = Uri.parse(uriStr);
            String scheme = uri.getScheme();
            if ("content".equals(scheme) || "file".equals(scheme)) {
                is = getContentResolver().openInputStream(uri);
            } else if (uriStr.startsWith("/")) {
                is = new java.io.FileInputStream(uriStr);
            }
            if (is == null) return null;

            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeStream(is, null, bounds);
            fechar(is);

            int amostra = 1;
            int maior = Math.max(bounds.outWidth, bounds.outHeight);
            while (maior / amostra > TAMANHO_CAPA * 2) amostra *= 2;

            BitmapFactory.Options ops = new BitmapFactory.Options();
            ops.inSampleSize = amostra;
            ops.inPreferredConfig = Bitmap.Config.ARGB_8888;
            is = getContentResolver().openInputStream(uri);
            if (is == null) return null;
            Bitmap bmp = BitmapFactory.decodeStream(is, null, ops);
            fechar(is);
            return bmp;
        } catch (Exception e) {
            Log.w(TAG, "falha ao carregar capa: " + e.getMessage());
            fechar(is);
            return null;
        }
    }

    private static void fechar(InputStream is) {
        if (is != null) {
            try { is.close(); } catch (Exception ignored) {}
        }
    }

    /** Capa generica da marca (icone do app) quando a faixa nao tem album art. */
    private Bitmap capaFallback() {
        if (capaFallback != null) return capaFallback;
        Bitmap bmp = decodificarRecursoAmostrado(R.mipmap.ic_launcher);
        if (bmp == null) bmp = decodificarRecursoAmostrado(R.drawable.splash);
        capaFallback = bmp;
        return capaFallback;
    }

    private Bitmap decodificarRecursoAmostrado(int resId) {
        try {
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeResource(getResources(), resId, bounds);
            int amostra = 1;
            int maior = Math.max(bounds.outWidth, bounds.outHeight);
            while (maior / amostra > TAMANHO_CAPA) amostra *= 2;
            BitmapFactory.Options ops = new BitmapFactory.Options();
            ops.inSampleSize = amostra;
            return BitmapFactory.decodeResource(getResources(), resId, ops);
        } catch (Exception e) {
            return null;
        }
    }

    private void pararTudo() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Exception ignored) {}
        try {
            if (sessao != null) {
                sessao.setActive(false);
                sessao.release();
                sessao = null;
            }
        } catch (Exception ignored) {}
        try {
            stopForeground(true);
        } catch (Exception ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Exception ignored) {}
        if (sessao != null) {
            sessao.setActive(false);
            sessao.release();
            sessao = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
