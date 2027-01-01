package com.visionmusic.player;

import android.Manifest;
import android.content.ContentUris;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Ponte nativa do VisionMusic para a biblioteca de músicas do celular.
 *
 * Le o MediaStore (indice do sistema para a pasta Musica e demais audios),
 * pede a permissao correta por versao do Android e devolve os metadados no
 * mesmo formato consumido pela UI. A reproducao usa o caminho real convertido
 * por Capacitor.convertFileSrc no lado JavaScript.
 */
@CapacitorPlugin(
        name = "MusicFolder",
        permissions = {
                @Permission(alias = "audio", strings = {Manifest.permission.READ_MEDIA_AUDIO}),
                @Permission(alias = "storage", strings = {Manifest.permission.READ_EXTERNAL_STORAGE})
        }
)
public class MusicFolderPlugin extends Plugin {

    private String aliasPermissao() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ? "audio" : "storage";
    }

    private boolean temPermissao() {
        return getPermissionState(aliasPermissao()) == PermissionState.GRANTED;
    }

    @PluginMethod
    public void scan(final PluginCall call) {
        if (!temPermissao()) {
            requestPermissionForAlias(aliasPermissao(), call, "permissoesResultado");
            return;
        }
        carregar(call);
    }

    @PermissionCallback
    public void permissoesResultado(final PluginCall call) {
        if (temPermissao()) {
            carregar(call);
        } else {
            call.reject("Permissao para acessar as musicas foi negada.");
        }
    }

    private void carregar(final PluginCall call) {
        Cursor cursor = null;
        try {
            final JSArray faixas = new JSArray();
            final Uri colecao = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
            final String[] colunas = {
                    MediaStore.Audio.Media._ID,
                    MediaStore.Audio.Media.TITLE,
                    MediaStore.Audio.Media.ARTIST,
                    MediaStore.Audio.Media.ALBUM,
                    MediaStore.Audio.Media.ALBUM_ID,
                    MediaStore.Audio.Media.DURATION,
                    MediaStore.Audio.Media.DATA
            };
            final String selecao = MediaStore.Audio.Media.IS_MUSIC + " = 1";
            final String ordem = MediaStore.Audio.Media.TITLE + " ASC";

            cursor = getContext().getContentResolver().query(colecao, colunas, selecao, null, ordem);
            if (cursor != null) {
                final int iId = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media._ID);
                final int iTitulo = cursor.getColumnIndex(MediaStore.Audio.Media.TITLE);
                final int iArtista = cursor.getColumnIndex(MediaStore.Audio.Media.ARTIST);
                final int iAlbum = cursor.getColumnIndex(MediaStore.Audio.Media.ALBUM);
                final int iAlbumId = cursor.getColumnIndex(MediaStore.Audio.Media.ALBUM_ID);
                final int iDur = cursor.getColumnIndex(MediaStore.Audio.Media.DURATION);
                final int iData = cursor.getColumnIndex(MediaStore.Audio.Media.DATA);

                while (cursor.moveToNext()) {
                    final long id = cursor.getLong(iId);
                    final long albumId = iAlbumId >= 0 ? cursor.getLong(iAlbumId) : 0L;
                    final String caminho = iData >= 0 ? cursor.getString(iData) : "";

                    // Arte do album: URI do MediaStore servida pelo proxy content://
                    // do Capacitor (o JS converte com convertFileSrc).
                    String capa = "";
                    if (albumId > 0L) {
                        Uri arteUri = ContentUris.withAppendedId(
                                Uri.parse("content://media/external/audio/albumart"), albumId);
                        capa = arteUri.toString();
                    }

                    String titulo = iTitulo >= 0 ? cursor.getString(iTitulo) : null;
                    if (titulo == null || titulo.trim().isEmpty()) {
                        String nomeArquivo = caminho.substring(caminho.lastIndexOf('/') + 1);
                        int ponto = nomeArquivo.lastIndexOf('.');
                        titulo = ponto > 0 ? nomeArquivo.substring(0, ponto) : nomeArquivo;
                    }

                    String artista = iArtista >= 0 ? cursor.getString(iArtista) : null;
                    if (artista == null || artista.trim().isEmpty() || "<unknown>".equals(artista)) {
                        artista = "Artista desconhecido";
                    }

                    final String album = iAlbum >= 0 ? cursor.getString(iAlbum) : "";

                    // Pasta = ultimo segmento do diretorio do arquivo (ex.: "Music").
                    String pasta = "Musicas";
                    if (caminho != null && caminho.contains("/")) {
                        String pai = caminho.substring(0, caminho.lastIndexOf('/'));
                        String segmento = pai.substring(pai.lastIndexOf('/') + 1);
                        if (!segmento.isEmpty()) pasta = segmento;
                    } else if (album != null && !album.isEmpty()) {
                        pasta = album;
                    }

                    final long durMs = iDur >= 0 ? cursor.getLong(iDur) : 0L;
                    final String uri = ContentUris.withAppendedId(colecao, id).toString();

                    final JSObject f = new JSObject();
                    f.put("id", String.valueOf(id));
                    f.put("titulo", titulo);
                    f.put("artista", artista);
                    f.put("album", album == null ? "" : album);
                    f.put("pasta", pasta);
                    f.put("segundos", Math.round(durMs / 1000.0));
                    f.put("caminho", caminho == null ? "" : caminho);
                    f.put("uri", uri);
                    f.put("capa", capa);
                    faixas.put(f);
                }
            }

            final JSObject resultado = new JSObject();
            resultado.put("faixas", faixas);
            call.resolve(resultado);
        } catch (final Exception e) {
            call.reject("Nao foi possivel ler a pasta de musicas: " + e.getMessage());
        } finally {
            if (cursor != null) cursor.close();
        }
    }
}
