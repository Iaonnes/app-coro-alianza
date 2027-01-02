"""Prueba en Chromium. Servir la raíz en 127.0.0.1:8134. Intercepta el servidor y bloquea la red externa."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
base=Path(__file__).resolve().parents[1]
tmp=Path(os.environ.get('AC_SHOTS','/tmp'))
tmp.mkdir(parents=True,exist_ok=True)
servicios=(base/'tests/planificacion-fixture.cjs').read_text()
plan=(base/'backend/Planificacion.gs').read_text()
def preparar(page,rol='COORDINADOR',n=1):
    page.set_default_timeout(4800)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('dialog',lambda d:d.accept())
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:8134/') else r.abort())
    page.add_init_script(script="""(()=>{
    """+servicios+"""
    const mock=entorno();Object.assign(window,mock.funciones);
    """+plan+"""
    window.mock=mock;
    window.users=(rol,n)=>{
      const idCoro='COR00000'+n,usuario={idCoro,perfil:rol,rol,nombre:'Prueba',nombreCoro:mock.appData(idCoro).meta.nombreCoro};
      sessionStorage.setItem('appcorus_v38_sesion_temp',JSON.stringify({usuario,idCoroActual:idCoro,expiraEn:Date.now()+3600000,sessionToken:rol+'-'+n}));
    };
    users('"""+rol+"""',"""+str(n)+""");
    const old=window.fetch;
    window.fetch=async (url,opt={})=>{
      if(!String(url).includes('script.google.com'))return old(url,opt);
      const d=JSON.parse(opt.body||'{}');let v={ok:true,coros:[{idCoro:'COR000001',nombreCoro:'Coro A'},{idCoro:'COR000002',nombreCoro:'Coro B'}]};
      if(d.accion==='planificacion3980')v=ac3980Planificacion_(d);
      if(d.accion==='obtenerDatosCoro')v=mock.appData(d.idCoro);
      if(d.accion==='obtenerEsquemasAdmin')v={ok:true,catalogos:mock.appData('COR000001').catalogos,eventos:[],esquemas:[]};
      return new Response(JSON.stringify(v),{status:200});
    };
    })()""")
    page.goto('http://127.0.0.1:8134/',wait_until='load')
    page.wait_for_function("typeof window.PlanCoro==='object'&&typeof window.appCorusElegirCanto3945==='function'&&typeof window.appCorusTemaLiturgicoActualizar==='function'")
    page.wait_for_timeout(350)
def plano(a):return '[data-plan="'+a+'"]'
def foto(n):
    page.wait_for_timeout(140)
    page.screenshot(path=tmp/(n+'.png'))
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
def entrar(area):
    page.evaluate('(a)=>mostrarSeccion(a)',area)
def sesion(rol,n):
    page.evaluate("""async ([rol,n])=>{PlanCoro.limpiar();users(rol,n);appCorusV38SincronizarGlobals();invalidarDatosAdminEsquemas();
    const data=await obtenerDatosApp(true);renderizarCalendario(data);renderizarEsquemas(data);}""",[rol,n])
    page.wait_for_timeout(150)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
    width=int(sys.argv[1]) if len(sys.argv)>1 else 390
    page=browser.new_page(viewport={'width':width,'height':850},is_mobile=width<800,has_touch=width<800,service_workers='block',timezone_id='America/Mexico_City')
    page.clock.set_fixed_time("2027-01-02T18:00:00Z")
    errors=[]
    def click(a):page.locator(plano(a)).first.click()
    def ver(iso):page.locator('button.pl-dia[data-fecha="'+iso+'"]').first.click()
    try:
        preparar(page)
        entrar('ensayos')
        page.wait_for_selector('[data-cal-day]')
        foto('semana')
        assert page.locator('[data-pl-dia="2027-01-03"]').count()==1
        page.click('[aria-label="Semana siguiente"]')
        page.wait_for_selector('[data-pl-dia="2027-01-10"]')
        page.click('[data-cal-view="month"]')
        page.click('[data-day="10"]')
        assert 'Bautismo' in page.inner_text('#detalleFecha')
        foto('mes')
        page.click('#appCorusCalendarioCrearSeleccion')
        page.wait_for_selector('#actividadFecha')
        assert page.input_value('#actividadFecha')=='2027-01-10'
        assert page.input_value('#actividadTiempoLiturgico')=='Navidad'
        page.fill('#actividadFecha','2027-01-17')
        assert page.input_value('#actividadTiempoLiturgico')=='Tiempo Ordinario'
        page.fill('#actividadDescripcion','Mi celebración')
        page.fill('#actividadFecha','2027-01-24')
        assert page.input_value('#actividadDescripcion')=='Mi celebración'
        print('PASS · Navegación semanal y mensual, tiempo y fecha precargados')
        entrar('administracion')
        page.evaluate('mostrarPanelAdministracion(adminUsuario)')
        page.click('#plConfigCoro')
        foto('config')
        for k in ['anual','sugerirEsquemas','seguimiento','ensayos','recordatorios']:page.check('#plPreferencias [name="'+k+'"]')
        page.click('#plPreferencias [type=submit]')
        page.wait_for_selector('#plMes')
        foto('plan')
        page.select_option('#plMes','')
        assert page.locator('.pl-dia').count()>=80
        page.select_option('#plMes','01')
        ver('2027-01-17')
        foto('editor')
        page.fill('#plEditor [name=hora]','10:00')
        page.select_option('#plEditor [name=lugar]','Parroquia')
        click('agregarEnsayo')
        page.fill('[data-ens=fecha]','2027-01-14')
        page.fill('[data-ens=hora]','18:00')
        page.select_option('[data-ens=lugar]','Salón')
        for m in ['Entrada','Canto adicional','Canto adicional']:
            page.select_option('#plMomento',m)
            click('canto')
            page.locator('.v3829-song-row').first.click()
        page.fill('#plEditor [name=plantilla]','Base de enero')
        page.click('#plEditor [type=submit]')
        page.wait_for_function("mock.rows.length>=3")
        assert page.evaluate('mock.events.length')==0
        click('volver')
        ver('2027-01-24')
        click('sugerido')
        click('copiar')
        assert page.locator('.pl-song').count()==3
        assert not page.input_value('[name=hora]') and not page.locator('[data-ensayo]').count()
        assert 'III Domingo' in page.input_value('#plEditor [name=nombre]')
        click('quitar')
        page.click('#plEditor [type=submit]')
        click('volver')
        ver('2027-01-17')
        assert page.locator('.pl-song').count()==3
        print('PASS · Borrador, esquema base, dos adicionales y copia independiente')
        page.select_option('#plEditor [name=estado]','aprobado')
        page.click('#plEditor [type=submit]')
        page.wait_for_selector('[data-plan=publicar]')
        assert page.evaluate('mock.events.length')==0
        click('publicar')
        page.wait_for_selector('.pl-publicado')
        foto('publicado')
        assert page.evaluate('[mock.events.length,mock.schemes.length,mock.schemes[0].detalles.length]')==[2,1,3]
        click('volver')
        click('repertorio')
        page.locator('[data-codigo]').first.select_option('dominado')
        page.wait_for_function("mock.rows.some(x=>x[1]==='canto')")
        print('PASS · Aprobación y publicación explícita para el coro con su ensayo y seguimiento')
        sesion('COORDINADOR',2)
        assert not page.locator('.pl-dia').count() and page.locator('#planCoro [data-plan=ajustes]').count()==1
        click('ajustes')
        assert not page.is_checked('[name=anual]') and not page.locator('[data-plan=disposiciones]').count()
        sesion('MIEMBRO',1)
        assert page.locator('#planCoro').is_hidden()
        assert not page.locator('#appCorusCalendarioCrearSeleccion').count()
        sesion('SUPERADMIN',1)
        entrar('esquemas');click('abrir');click('ajustes');click('disposiciones')
        page.fill('#plAjuste','2027-01-24')
        page.locator('#plAjuste').dispatch_event('change')
        page.fill('#plDisposicion [name=nombre]','Ajuste de prueba')
        page.fill('#plDisposicion [name=fuente]','https://example.org/agenda')
        page.fill('#plDisposicion [name=nota]','Caso simulado')
        page.click('#plDisposicion [type=submit]')
        page.wait_for_function("PlanCoro.dia('2027-01-24').nombre==='Ajuste de prueba'")
        click('volver');click('volver')
        assert page.locator('.pl-alert').count()>=1
        ver('2027-01-24')
        assert page.input_value('#plEditor [name=nombre]')!='Ajuste de prueba'
        sesion('MIEMBRO',2)
        assert page.evaluate("PlanCoro.dia('2027-01-24').nombre")== 'Ajuste de prueba'
        print('PASS · Aislamiento por coro, calendario compartido, aviso sin sobrescritura')
        assert not errors,errors
    except Exception:
        print('ERROR',errors, page.locator('body').inner_text()[:1000])
        page.screenshot(path=tmp/'error.png')
        raise
    finally:
        browser.close()
