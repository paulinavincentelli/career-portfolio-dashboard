"""Build the entirely local CPD app, icon and launchd service configuration."""
import os, platform, plistlib, struct, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
app=root/'Career Portfolio Dashboard.app'
contents=app/'Contents'
for part in ('MacOS','Resources'):
    (contents/part).mkdir(parents=True,exist_ok=True)
cache=Path('/tmp/cpd-swift-module-cache'); cache.mkdir(exist_ok=True)
swiftc=subprocess.check_output(['/usr/bin/xcrun','--find','swiftc'],text=True).strip()
sdk=subprocess.check_output(['/usr/bin/xcrun','--show-sdk-path'],text=True).strip()
compiler=[swiftc,'-target',platform.machine()+'-apple-macosx13.0','-sdk',sdk,'-module-cache-path',str(cache)]
subprocess.run(compiler+[str(root/'macos/DrawIcon.swift'),'-o',str(root/'macos/draw-icon')],check=True)
subprocess.run([str(root/'macos/draw-icon'),str(root/'macos/CPD.iconset')],check=True)
# Package the standard PNG representations directly into a modern ICNS container.
representations=[('icp4','16x16'),('icp5','32x32'),('icp6','32x32@2x'),
                 ('ic07','128x128'),('ic08','256x256'),('ic09','512x512'),
                 ('ic10','512x512@2x'),('ic11','16x16@2x'),('ic12','32x32@2x'),
                 ('ic13','128x128@2x'),('ic14','256x256@2x')]
chunks=[]
for kind,size in representations:
    png=(root/f'macos/CPD.iconset/icon_{size}.png').read_bytes()
    chunks.append(kind.encode()+struct.pack('>I',len(png)+8)+png)
payload=b''.join(chunks)
(contents/'Resources/CPD.icns').write_bytes(b'icns'+struct.pack('>I',len(payload)+8)+payload)
subprocess.run(compiler+['-O',str(root/'macos/CPD.swift'),'-o',str(contents/'MacOS/CPD')],check=True)
info=dict(CFBundleName='CPD',CFBundleDisplayName='Career Portfolio Dashboard',
    CFBundleIdentifier='local.cpd',CFBundleExecutable='CPD',CFBundlePackageType='APPL',
    CFBundleIconFile='CPD',CFBundleShortVersionString='1.0',CFBundleVersion='1',
    NSHighResolutionCapable=True,LSMinimumSystemVersion='13.0',
    NSHumanReadableCopyright='Local Career Portfolio Dashboard')
(contents/'Info.plist').write_bytes(plistlib.dumps(info))
subprocess.run(['/usr/bin/codesign','--force','--deep','--sign','-',str(app)],check=True)
runtime=root/'runtime'; runtime.mkdir(exist_ok=True)
agent=dict(Label='local.career-portfolio-dashboard',ProgramArguments=[sys.executable,str(root/'server.py')],
    WorkingDirectory=str(root),RunAtLoad=True,KeepAlive=True,ThrottleInterval=10,
    ProcessType='Background',StandardOutPath=str(runtime/'server.log'),StandardErrorPath=str(runtime/'server-error.log'),
    EnvironmentVariables={'PYTHONUNBUFFERED':'1'},ExitTimeOut=10)
(root/'macos/local.career-portfolio-dashboard.plist').write_bytes(plistlib.dumps(agent))
print(app)
