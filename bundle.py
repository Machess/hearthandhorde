from pathlib import Path
import re,base64,json
root=Path('www')
def read(p):return (root/p).read_text()
def data(p):return base64.b64encode((root/p).read_bytes()).decode()
style=read('style.css')
if re.search(r'(?m)^\s*(?:import |export |function |const )',style) or not all(rule in style for rule in ('#hud','#overlay','#green button','@font-face','.sealRow')):
    raise ValueError('Missing UI styles or JavaScript found in style.css')
css=re.sub(r'url\(["\x27]?(fonts/[^)"\x27]+)["\x27]?\)',lambda m:'url(data:font/woff2;base64,'+data(m[1])+')',style)
assets={p.stem:'data:image/webp;base64,'+data(p.relative_to(root)) for p in root.glob('art/*.webp')}
js='globalThis.storyData='+json.dumps(assets)+';\n'+re.sub(r'\bhas\b','dataHas',read('data.js'))+'\nconst W=WEAPONS,P=PASSIVES,M=MONSTERS,V=VILLAGERS,B=BUILDINGS,D=DISHES,Q=QUALITY;\n'+read('progression.js')+'\n'+read('art.js')+'\n'+read('audio.js')+'\n'+read('main.js')
js=re.sub(r'import\s*\{[^}]+\}\s*from\s*[^\n]+','',js).replace('export ','').replace('if ("serviceWorker" in navigator','if (false')
fallback="""<script>
(function ensureGameLayout(){
 const canvas=document.getElementById('scene');
 if(getComputedStyle(canvas).position==='fixed' && getComputedStyle(document.body).marginTop==='0px' && getComputedStyle(document.getElementById('hud')).pointerEvents==='none')return;
 const css=decodeURIComponent(escape(atob('"""+__import__('base64').b64encode(css.encode()).decode()+"""')));
 try{
   const recovered=new CSSStyleSheet();
   recovered.replaceSync(css);
   document.adoptedStyleSheets=[...document.adoptedStyleSheets,recovered];
 }catch(err){
   const recovered=document.createElement('style');
   recovered.textContent=css;document.head.appendChild(recovered);
 }
})();
</script>"""
html=read('index.html').split('<link')[0]+'<style>'+css+'</style><body>'+read('index.html').split('<body>')[1].split('<script')[0]+fallback+'<script type=module>'+js+'</script><!--'+read('fonts/OFL.txt')+'--></body></html>'
Path('Hearth-and-Horde-v0.25.0.html').write_text(html)
trial=html.replace('localStorage["hh" + k]', 'localStorage["hhTrial24" + k]')
trial=trial.replace('function home() {',Path('trial.js').read_text()+'\nfunction home() {')
trial=trial.replace('Raise a ruined village. Survive the woods that swallowed it.', 'Ritual trials · Separate practice save')
trial=trial.replace('    (s\n      ? btn(read("trip")',"""    btn('Choose a ritual',trialMenu,'gold')+
    (s
      ? btn(read("trip")""")
assert "btn('Choose a ritual'" in trial and 'localStorage["hh" + k]' not in trial
Path('Hearth-and-Horde-Ritual-Trials.html').write_text(trial)
