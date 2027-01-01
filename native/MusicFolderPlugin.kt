package com.visionmusic.player

import android.Manifest
import android.content.ContentUris
import android.os.Build
import android.provider.MediaStore
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback

/**
 * Ponte nativa do VisionMusic para a biblioteca de músicas do celular.
 *
 * Lê o MediaStore (índice do sistema para a pasta Música e demais áudios),
 * pede a permissão correta por versão do Android e devolve os metadados
 * no mesmo formato que a UI web consome. A reprodução usa o caminho real
 * convertido por Capacitor.convertFileSrc no lado JS.
 */
@CapacitorPlugin(
    name = "MusicFolder",
    permissions = [
        Permission(alias = "audio", strings = [Manifest.permission.READ_MEDIA_AUDIO]),
        Permission(alias = "storage", strings = [Manifest.permission.READ_EXTERNAL_STORAGE])
    ]
)
class MusicFolderPlugin : Plugin() {

    private fun aliasPermissao(): String =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) "audio" else "storage"

    private fun temPermissao(): Boolean =
        getPermissionState(aliasPermissao()) == PermissionState.GRANTED

    @PluginMethod
    fun scan(call: PluginCall) {
        if (!temPermissao()) {
            requestPermissionForAlias(aliasPermissao(), call, "permissoesResultado")
            return
        }
        carregar(call)
    }

    @PermissionCallback
    fun permissoesResultado(call: PluginCall) {
        if (temPermissao()) carregar(call)
        else call.reject("Permissão para acessar as músicas foi negada.")
    }

    private fun carregar(call: PluginCall) {
        try {
            val faixas = JSArray()
            val colecao = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI
            val colunas = arrayOf(
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.TITLE,
                MediaStore.Audio.Media.ARTIST,
                MediaStore.Audio.Media.ALBUM,
                MediaStore.Audio.Media.DURATION,
                MediaStore.Audio.Media.DATA,
                MediaStore.Audio.Media.BUCKET_DISPLAY_NAME
            )
            val selecao = "${MediaStore.Audio.Media.IS_MUSIC} = 1"
            val ordem = "${MediaStore.Audio.Media.TITLE} ASC"

            context.contentResolver.query(colecao, colunas, selecao, null, ordem)?.use { c ->
                val iId = c.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val iTitulo = c.getColumnIndex(MediaStore.Audio.Media.TITLE)
                val iArtista = c.getColumnIndex(MediaStore.Audio.Media.ARTIST)
                val iAlbum = c.getColumnIndex(MediaStore.Audio.Media.ALBUM)
                val iDur = c.getColumnIndex(MediaStore.Audio.Media.DURATION)
                val iData = c.getColumnIndex(MediaStore.Audio.Media.DATA)
                val iBucket = c.getColumnIndex(MediaStore.Audio.Media.BUCKET_DISPLAY_NAME)

                while (c.moveToNext()) {
                    val id = c.getLong(iId)
                    val caminho = if (iData >= 0) c.getString(iData) ?: "" else ""
                    val titulo = (if (iTitulo >= 0) c.getString(iTitulo) else null)
                        ?.takeIf { it.isNotBlank() }
                        ?: caminho.substringAfterLast('/').substringBeforeLast('.')
                    val artista = (if (iArtista >= 0) c.getString(iArtista) else null)
                        ?.takeIf { it.isNotBlank() && it != "<unknown>" }
                        ?: "Artista desconhecido"
                    val album = if (iAlbum >= 0) c.getString(iAlbum) ?: "" else ""
                    val bucket = if (iBucket >= 0) c.getString(iBucket) ?: "" else ""
                    val durMs = if (iDur >= 0) c.getLong(iDur) else 0L
                    val uri = ContentUris.withAppendedId(colecao, id).toString()

                    // Em Android <= 28 o BUCKET pode vir nulo; deriva do caminho.
                    val pasta = bucket.takeIf { it.isNotBlank() }
                        ?: caminho.substringBeforeLast('/', "")
                            .substringAfterLast('/', "Músicas")
                            .ifBlank { album.ifBlank { "Músicas" } }

                    val f = JSObject()
                    f.put("id", id.toString())
                    f.put("titulo", titulo)
                    f.put("artista", artista)
                    f.put("album", album)
                    f.put("pasta", pasta)
                    f.put("segundos", Math.round(durMs / 1000.0))
                    f.put("caminho", caminho)
                    f.put("uri", uri)
                    f.put("capa", "")
                    faixas.put(f)
                }
            }
            val resultado = JSObject()
            resultado.put("faixas", faixas)
            call.resolve(resultado)
        } catch (e: Exception) {
            call.reject("Não foi possível ler a pasta de músicas: ${e.message}", e)
        }
    }
}
