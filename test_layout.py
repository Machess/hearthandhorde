from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':778,'height':1150},has_touch=True)
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e:print(str(e)[:130]))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 for build in ['v0.25.0','Ritual-Trials']:
  p.goto(Path('Hearth-and-Horde-'+build+'.html').resolve().as_uri())
  p.get_by_text('New game',exact=True).click()
  p.get_by_text('Female',exact=True).tap()
  p.locator('#portal span').wait_for()
  for w,h in [(778,1150),(390,844),(778,1150)]:
   p.set_viewport_size({'width':w,'height':h})
   p.wait_for_function("document.querySelector('#scene').width === innerWidth")
   p.wait_for_timeout(300)
   assert p.evaluate("""() => document.documentElement.scrollHeight===innerHeight &&
    document.documentElement.scrollWidth===innerWidth &&
    getComputedStyle(document.querySelector('#hud')).position==='fixed' &&
    [...document.querySelectorAll('#green button,#wealth button,#dock button')].every(el=>{
     const r=el.getBoundingClientRect()
     return r.width>0 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
       el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })"""), (build,w,h)
  p.locator('#portal span').tap()
  p.locator('.nineLeaves').wait_for()
  assert p.locator('.nineLeaves > *').count()==9
  p.get_by_text('‹ Village',exact=True).tap()
  p.locator('#town').tap()
  p.locator('#overlay section').wait_for()
  assert not errors,errors
  print(build,'passed')
