"""Combina una copia privada del backend compatible con la extensión de planificación."""
import argparse
from pathlib import Path

def combinar(texto):
    version = 'const APPCORUS_BACKEND_VERSION = "3.9.4.7";'
    if texto.count(version) != 1 or 'ac3980Planificacion_' in texto:
        raise ValueError("Se requiere la base 3.9.4.7 sin la extensión. Comprueba la versión antes de integrar.")
    for fn in ('apiV38ValidarToken_', 'apiV38NombreCoro_', 'apiV2CrearActividadAdmin',
               'apiV2CrearEsquemaAdminConAlcance','api3947GuardarEsquema_','valorExisteEnCatalogo'):
        if 'function '+fn+'(' not in texto:
            raise ValueError('Falta '+fn+' en la base.')
    texto = texto.replace(version, version.replace('3.9.4.7','3.9.8.0'))
    i = texto.index('  respuesta.sesion =', texto.index('function apiV38ObtenerDatosSesion_('))
    texto = texto[:i] + '  if (respuesta.meta) respuesta.meta.planificacion = 3980;\n' + texto[i:]
    i = texto.index('    if (!accion)',texto.index('    const accion =',texto.index('function doPost(e)')))
    texto = texto[:i] + '''    if (accion === "planificacion3980") {
      return responderJSON(ac3980Planificacion_(datos));
    }

''' + texto[i:]
    i = texto.index('function apiV2CrearActividadAdmin(')
    j = texto.index('.getDocumentLock();', i)
    if j > texto.index('lock.waitLock(',i):
        raise ValueError("Revisa el bloqueo de la creación de actividades.")
    texto = texto[:j] + texto[j:].replace('.getDocumentLock();','.getDocumentLock() || LockService.getScriptLock();',1)
    extension = Path(__file__).with_name('Planificacion.gs').read_text(encoding='utf-8')
    extension = extension[extension.index('const AC3980_HOJA'):]
    return ('// AppCorus V3.9.8.0 · 2027-01-02 · Planificación integrada en doPost.\n'
            '// Conserva las demás secuencias y propiedades del proyecto de Apps Script.\n' +
            texto.rstrip() + '\n\n// Calendario y planificación por coro\n' + extension)

if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('base',type=Path)
    p.add_argument('salida',type=Path)
    args = p.parse_args()
    combinado = combinar(args.base.read_text(encoding='utf-8-sig'))
    with args.salida.open('x',encoding='utf-8') as out:
        out.write(combinado)
