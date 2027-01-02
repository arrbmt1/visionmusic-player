package com.visionmusic.player;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Ponte JS do servico de reproducao em segundo plano.
 *
 * JS: Capacitor.Plugins.Playback.iniciar()/atualizar({titulo,artista,tocando})/parar()
 * e ouve o evento "acao" ({ acao: 'play'|'pause'|'prox'|'ant' }) vindo da notificacao.
 */
@CapacitorPlugin(name = "Playback")
public class PlaybackPlugin extends Plugin {

    private static volatile PlaybackPlugin instancia;
    private static final int REQ_NOTIF = 7123;

    @Override
    public void load() {
        instancia = this;
    }

    /** Chamado pelo PlaybackService quando o usuario toca num controle da notificacao. */
    static void enviarAcao(String acao) {
        PlaybackPlugin p = instancia;
        if (p != null) {
            JSObject dados = new JSObject();
            dados.put("acao", acao);
            p.notifyListeners("acao", dados);
        }
    }

    /** Seek vindo da barra da MediaSession/tela de bloqueio (posicao em ms). */
    static void enviarSeek(long posMs) {
        PlaybackPlugin p = instancia;
        if (p != null) {
            JSObject dados = new JSObject();
            dados.put("acao", "seek");
            dados.put("posMs", posMs);
            p.notifyListeners("acao", dados);
        }
    }

    private void pedirPermissaoNotificacao() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            boolean concedida = ContextCompat.checkSelfPermission(
                    getContext(), Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            if (!concedida && getActivity() != null) {
                ActivityCompat.requestPermissions(
                        getActivity(),
                        new String[]{Manifest.permission.POST_NOTIFICATIONS},
                        REQ_NOTIF);
            }
        }
    }

    private void colocarExtras(Intent i, PluginCall call) {
        String titulo = call.getString("titulo");
        String artista = call.getString("artista");
        Boolean tocando = call.getBoolean("tocando");
        if (titulo != null) i.putExtra(PlaybackService.EX_TITULO, titulo);
        if (artista != null) i.putExtra(PlaybackService.EX_ARTISTA, artista);
        if (tocando != null) i.putExtra(PlaybackService.EX_TOCANDO, tocando);
        String capa = call.getString("capa");
        if (capa != null && !capa.isEmpty()) i.putExtra(PlaybackService.EX_CAPA, capa);
        Double posMs = call.getDouble("posMs", 0d);
        if (posMs != null && posMs > 0) i.putExtra(PlaybackService.EX_POS_MS, posMs.longValue());
        Double durMs = call.getDouble("durMs", 0d);
        if (durMs != null && durMs > 0) i.putExtra(PlaybackService.EX_DUR_MS, durMs.longValue());
    }

    @PluginMethod
    public void iniciar(final PluginCall call) {
        try {
            pedirPermissaoNotificacao();
            Intent i = new Intent(getContext(), PlaybackService.class);
            i.setAction(PlaybackService.A_INICIAR);
            colocarExtras(i, call);
            ContextCompat.startForegroundService(getContext(), i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Nao foi possivel iniciar o servico de reproducao: " + e.getMessage());
        }
    }

    @PluginMethod
    public void atualizar(final PluginCall call) {
        try {
            Intent i = new Intent(getContext(), PlaybackService.class);
            i.setAction(PlaybackService.A_ATUALIZAR);
            colocarExtras(i, call);
            ContextCompat.startForegroundService(getContext(), i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Nao foi possivel atualizar a notificacao: " + e.getMessage());
        }
    }

    @PluginMethod
    public void parar(final PluginCall call) {
        try {
            Intent i = new Intent(getContext(), PlaybackService.class);
            i.setAction(PlaybackService.A_PARAR);
            getContext().startService(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Nao foi possivel parar o servico: " + e.getMessage());
        }
    }
}
