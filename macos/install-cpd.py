"""Install CPD locally. Run from Terminal with Install-CPD.command."""
import argparse
import json
import os
from pathlib import Path
import plistlib
import shutil
import signal
import subprocess
import sys
import time
from datetime import datetime
from urllib.request import urlopen

ROOT=Path(__file__).resolve().parents[1]
LABEL='local.career-portfolio-dashboard'
BUNDLE='local.cpd'
DOMAIN=f'gui/{os.getuid()}'
TARGET=f'{DOMAIN}/{LABEL}'
SOURCE=ROOT/'Career Portfolio Dashboard.app'
DEST=Path.home()/'Applications/Career Portfolio Dashboard.app'
AGENT=Path.home()/f'Library/LaunchAgents/{LABEL}.plist'
CONFIG=ROOT/f'macos/{LABEL}.plist'
URL='http://127.0.0.1:58325/#overview'

def command(*args, check=True):
    result=subprocess.run(list(args),text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if check and result.returncode:
        raise RuntimeError(result.stderr.strip() or f'{args[0]} failed ({result.returncode})')
    return result

def healthy():
    try:
        with urlopen('http://127.0.0.1:58325/api/status',timeout=1) as response:
            return response.status==200 and isinstance(json.load(response).get('connected'),bool)
    except Exception:
        return False

def verify_sources():
    info=plistlib.loads((SOURCE/'Contents/Info.plist').read_bytes())
    config=plistlib.loads(CONFIG.read_bytes())
    assert info['CFBundleIdentifier']==BUNDLE, 'Unexpected app bundle'
    assert config['Label']==LABEL and config['KeepAlive'] and config['RunAtLoad'], 'Unexpected service configuration'
    assert Path(config['ProgramArguments'][1]).resolve()==(ROOT/'server.py').resolve(), 'Server path changed; rebuild the app first'
    assert Path(config['ProgramArguments'][0]).is_file(), 'Python interpreter unavailable'
    assert (ROOT/'dist/index.html').is_file(), 'Dashboard files missing'
    command('/usr/bin/codesign','--verify','--deep','--strict',str(SOURCE))
    return config

def backup(path):
    if path.exists():
        folder=ROOT/'runtime/backups'/datetime.now().strftime('%Y%m%d-%H%M%S-%f')
        folder.mkdir(parents=True)
        target=folder/path.name
        if path.is_dir(): shutil.copytree(path,target)
        else: shutil.copy2(path,target)
        return target

def stop_previous_server():
    # Never terminate an unrelated process occupying the configured port.
    result=command('/usr/sbin/lsof','-nP','-iTCP:58325','-sTCP:LISTEN','-t',check=False)
    for value in set(result.stdout.split()):
        pid=int(value)
        cmd=command('/bin/ps','-p',str(pid),'-o','command=',check=False).stdout
        cwd=command('/usr/sbin/lsof','-a','-p',str(pid),'-d','cwd','-Fn',check=False).stdout
        matches=str(ROOT/'server.py') in cmd or ('server.py' in cmd and f'n{ROOT}\n' in cwd)
        if not matches:
            raise RuntimeError(f'Port 58325 is occupied by another process ({pid}); no process was stopped.')
        os.kill(pid,signal.SIGTERM)
    for _ in range(30):
        if not healthy(): return
        time.sleep(.1)
    raise RuntimeError('The previous server did not stop.')

def pin_dock():
    result=command('/usr/bin/defaults','export','com.apple.dock','-',check=False)
    existing=plistlib.loads(result.stdout.encode()) if result.returncode==0 else {}
    tiles=existing.get('persistent-apps',[])
    uri=DEST.as_uri()+'/'
    if any(t.get('tile-data',{}).get('bundle-identifier')==BUNDLE or
           t.get('tile-data',{}).get('file-data',{}).get('_CFURLString')==uri for t in tiles):
        return
    tile={'tile-type':'file-tile','tile-data':{'file-data':{'_CFURLString':uri,'_CFURLStringType':15},
          'file-label':'CPD','bundle-identifier':BUNDLE,'file-type':41}}
    command('/usr/bin/defaults','write','com.apple.dock','persistent-apps','-array-add',plistlib.dumps(tile).decode())
    command('/usr/bin/killall','Dock',check=False)

def install():
    verify_sources()
    # Verify destinations belong to CPD before replacing anything.
    if DEST.exists():
        info=plistlib.loads((DEST/'Contents/Info.plist').read_bytes())
        if info.get('CFBundleIdentifier')!=BUNDLE:
            raise RuntimeError(f'{DEST} belongs to another app; it was not changed.')
    if AGENT.exists() and plistlib.loads(AGENT.read_bytes()).get('Label')!=LABEL:
        raise RuntimeError('The existing LaunchAgent belongs to another service; it was not changed.')
    registered=command('/bin/launchctl','print',TARGET,check=False).returncode==0
    if registered: command('/bin/launchctl','bootout',TARGET)
    stop_previous_server()
    DEST.parent.mkdir(parents=True,exist_ok=True)
    backup(DEST); backup(AGENT)
    if DEST.exists(): shutil.rmtree(DEST)
    shutil.copytree(SOURCE,DEST)
    AGENT.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(CONFIG,AGENT); AGENT.chmod(0o644)
    command('/bin/launchctl','enable',TARGET)
    command('/bin/launchctl','bootstrap',DOMAIN,str(AGENT))
    for _ in range(50):
        if healthy(): break
        time.sleep(.2)
    else: raise RuntimeError(f'The server did not become healthy. See {ROOT / "runtime/server-error.log"}.')
    service=command('/bin/launchctl','print',TARGET).stdout
    if 'state = running' not in service:
        raise RuntimeError('The dashboard responds, but launchd has not confirmed the managed process.')
    try:
        pin_dock()
        print('CPD icon added to the Dock.')
    except Exception as error:
        print(f'Dock pinning could not finish: {error}\nDrag the installed CPD app into the Dock manually.')
    command('/usr/bin/open',str(DEST))
    print('CPD installed. The dashboard starts at login and restarts automatically if its server exits.')
    print('Closing Codex or quitting the CPD launcher does not stop the background server.')
    print('The Mac must be awake and you must be logged in. No files were uploaded.')
    print(URL)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true',help='Validate local app and service files without installing')
    args=parser.parse_args()
    try:
        if args.check:
            verify_sources(); print('Local app signature, bundle, Python, server path and launchd configuration validated.')
        else: install()
    except Exception as error:
        print(f'CPD setup did not finish: {error}',file=sys.stderr)
        sys.exit(1)
