package com.visionmusic.player;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Servico de primeiro plano do VisionMusic: mantem o processo vivo durante a
 * reproducao em segundo plano e exibe uma notificacao de midia com controles
 * (anterior / play-pause / proxima). Os cliques sao repassados ao
 * PlaybackPlugin e entao ao JavaScript, que controla o mesmo audio do app.
 *
 * O audio em si continua sendo o do WebView; este servico nao decodifica.
 */
public class PlaybackService extends Service {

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

    private static String titulo = "VisionMusic";
    private static String artista = "";
    private static boolean tocando = false;

    private MediaSession sessao;
    private PowerManager.WakeLock wakeLock;

    @Override
    public void onCreate() {
        super.onCreate();
        criarCanal();
        sessao = new MediaSession(this, "VisionMusicPlayback");
        PlaybackState estado = new PlaybackState.Builder()
                .setActions(
                        PlaybackState.ACTION_PLAY |
                        PlaybackState.ACTION_PAUSE |
                        PlaybackState.ACTION_SKIP_TO_NEXT |
                        PlaybackState.ACTION_SKIP_TO_PREVIOUS)
                .setState(PlaybackState.STATE_PAUSED, 0L, 1f)
                .build();
        sessao.setPlaybackState(estado);
        sessao.setActive(true);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String acao = intent != null ? intent.getAction() : A_INICIAR;

        if (intent != null) {
            if (intent.hasExtra(EX_TITULO)) titulo = intent.getStringExtra(EX_TITULO);
            if (intent.hasExtra(EX_ARTISTA)) artista = intent.getStringExtra(EX_ARTISTA);
            if (intent.hasExtra(EX_TOCANDO)) tocando = intent.getBooleanExtra(EX_TOCANDO, tocando);
        }

        if (A_PARAR.equals(acao)) {
            pararTudo();
            return START_NOT_STICKY;
        }

        // Acoes vindas da notificacao: atualiza o estado e repassa ao JS.
        switch (acao == null ? "" : acao) {
            case A_PLAY:
                tocando = true;
                PlaybackPlugin.enviarAcao("play");
                break;
            case A_PAUSE:
                tocando = false;
                PlaybackPlugin.enviarAcao("pause");
                break;
            case A_PROX:
                PlaybackPlugin.enviarAcao("prox");
                break;
            case A_ANT:
                PlaybackPlugin.enviarAcao("ant");
                break;
            default:
                break;
        }

        gerenciarWakeLock(tocando);
        atualizarSessao();
        Notification notif = construirNotificacao();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID, notif,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, notif);
        }
        return START_STICKY;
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
        MediaMetadata meta = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, titulo)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, artista)
                .build();
        sessao.setMetadata(meta);
        int estado = tocando ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED;
        PlaybackState pb = new PlaybackState.Builder()
                .setActions(
                        PlaybackState.ACTION_PLAY |
                        PlaybackState.ACTION_PAUSE |
                        PlaybackState.ACTION_SKIP_TO_NEXT |
                        PlaybackState.ACTION_SKIP_TO_PREVIOUS)
                .setState(estado, 0L, tocando ? 1f : 0f)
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

        b.setSmallIcon(R.drawable.ic_nota)
                .setContentTitle(titulo == null || titulo.isEmpty() ? "VisionMusic" : titulo)
                .setContentText(artista == null ? "" : artista)
                .setOngoing(tocando)
                .setShowWhen(false)
                .setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(abrirApp());

        Notification.MediaStyle estilo = new Notification.MediaStyle();
        if (sessao != null) estilo.setMediaSession(sessao.getSessionToken());
        estilo.setShowActionsInCompactView(0, 1, 2);
        b.setStyle(estilo);

        b.addAction(android.R.drawable.ic_media_previous, "Anterior", acaoPI(A_ANT));
        if (tocando) {
            b.addAction(android.R.drawable.ic_media_pause, "Pausar", acaoPI(A_PAUSE));
        } else {
            b.addAction(android.R.drawable.ic_media_play, "Tocar", acaoPI(A_PLAY));
        }
        b.addAction(android.R.drawable.ic_media_next, "Próxima", acaoPI(A_PROX));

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
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(canal);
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
