#!/usr/bin/env python3
"""Read-only measurement of published APKs. Does not build, install or modify an APK.
Standard library only. Stored/compressed bytes are actual ZIP measurements, not
source-folder estimates. Markers prove presence, never execution or exact size.
"""
import argparse, base64, collections, hashlib, json, os, re, struct, subprocess, zlib, zipfile
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
MARKERS={
 'en': ['prea1-01-hello','prea1-01-s1'],
 'ru': ['ru-a1-introducing-yourself','russianPreA1'],
 'tr': ['tr-l1-greetings','tr1-009'],
 'de': ['de-a1-greetings','de-a1-greetings-s1'],
 'fr': ['fr-a1-greetings','fr-a1-greetings-s1'],
 'es': ['es-a1-greetings','es-a1-greetings-s1'],
 'ar': ['ar-a1','ar-prea1'],
 'webOnlyEngine': ['espeak-ng.wasm','piper_phonemize.wasm'],
 'oldSceneResources': ['travel-city-scene','travelhotel','travel_city_scene'],
 'routerAdmin': ['./admin/_layout.tsx','./admin/index.tsx'],
 'routerPermissions': ['./permissions.tsx'],
 'travelBook': ['historical-source-225-1','rtb-p','source-book'],
 'travelLegacy': ['rt-alphabet:linear:','rt-alphabet'],
 'management': ['education_enrollments','AdminProvider','app_releases'],
 'legacyDeviceAgent': ['battery_level','ram_total','remote_commands'],
}
NATIVE={
 'location':'expo/modules/location/', 'battery':'expo/modules/battery/',
 'notifications':'expo/modules/notifications/', 'backgroundTask':'expo/modules/backgroundtask/',
 'taskManager':'expo/modules/taskManager/', 'chatForeground':'expo/modules/milochatforeground/',
 'studyReminder':'expo/modules/milostudyreminder/', 'apkVerifier':'expo/modules/miloapkverifier/',
 'reanimated':'com/swmansion/reanimated/', 'speechRecognition':'expo/modules/speechrecognition/',
 'localAuthentication':'expo/modules/localauthentication/',
}

def group(n):
 if n.startswith('lib/'):return '/'.join(n.split('/')[:2])
 if n=='assets/index.android.bundle':return 'JS bundle'
 if re.fullmatch(r'classes\d*\.dex',n):return 'DEX'
 if n=='resources.arsc':return 'resource table'
 if n.startswith('res/'):return 'resources'
 if n.startswith('assets/'):return 'other assets'
 return 'other'

def font_name(raw):
 try:
  count=struct.unpack_from('>H',raw,4)[0]
  for i in range(count):
   off=12+16*i
   if raw[off:off+4]!=b'name':continue
   base=struct.unpack_from('>I',raw,off+8)[0]
   _,records,stringoff=struct.unpack_from('>HHH',raw,base)
   values={}
   for j in range(records):
    platform,encoding,lang,nameid,size,pos=struct.unpack_from('>HHHHHH',raw,base+6+12*j)
    if nameid not in [1,2,6]:continue
    value=raw[base+stringoff+pos:base+stringoff+pos+size].decode('utf-16-be' if platform in [0,3] else 'mac_roman',errors='replace')
    if nameid not in values or lang==1033:values[nameid]=value
   return {'family':values.get(1),'style':values.get(2),'postscript':values.get(6)}
 except (ValueError,struct.error,UnicodeError):pass
 return {}

def audit(apk,asset,hashes,aapt):
 raw=apk.read_bytes();sha=hashlib.sha256(raw).hexdigest()
 assert sha==asset['digest'].removeprefix('sha256:') and len(raw)==asset['size'],f'Published checksum/size mismatch: {apk}'
 totals=collections.defaultdict(lambda:{'compressed':0,'raw':0,'entries':0})
 payloads=collections.defaultdict(list);matched=[];fonts=[];bundle=b'';dex=[];files=[];media=collections.Counter()
 with zipfile.ZipFile(apk) as z:
  for i in z.infolist():
   if i.is_dir():continue
   value=z.read(i);bucket=totals[group(i.filename)];bucket['compressed']+=i.compress_size;bucket['raw']+=i.file_size;bucket['entries']+=1
   row={'path':i.filename,'compressed':i.compress_size,'raw':i.file_size,'method':i.compress_type};files.append(row)
   digest=hashlib.sha256(value).hexdigest()
   if len(value)>=1024:payloads[digest].append(row)
   if digest in hashes:matched.append({**row,'sourcePaths':hashes[digest]})
   if i.filename=='assets/index.android.bundle':bundle=value;bundle_info=row
   if re.fullmatch(r'classes\d*\.dex',i.filename):dex.append(value)
   if i.filename.lower().endswith(('.ttf','.otf')):fonts.append({**row,**font_name(value)})
   if i.filename.lower().endswith(('.mp3','.wav','.ogg','.m4a','.flac')):media[Path(i.filename).suffix.lower()]+=i.compress_size
 assert bundle,'Missing executable bundle'
 def includes(token):return token.encode() in bundle or token.encode('utf-16-le') in bundle
 probe={key:{p:includes(p) for p in vals} for key,vals in MARKERS.items()}
 native={key:any(value.encode() in d for d in dex) for key,value in NATIVE.items()}
 duplicates=[]
 for digest,rows in payloads.items():
  if len(rows)>1:
   duplicates.append({'sha256':digest,'rawEach':rows[0]['raw'],'possibleRedundantCompressedBytes':sum(r['compressed'] for r in rows)-min(r['compressed'] for r in rows),'copies':rows})
 duplicates.sort(key=lambda g:g['possibleRedundantCompressedBytes'],reverse=True)
 permissions=subprocess.check_output([str(aapt),'dump','permissions',str(apk)],text=True)
 badging=subprocess.check_output([str(aapt),'dump','badging',str(apk)],text=True)
 resource_dump=subprocess.check_output([str(aapt),'dump','--values','resources',str(apk)],text=True)
 resource_refs=[];current=''
 for line in resource_dump.splitlines():
  resource=re.search(r'(?<!spec )resource 0x[0-9a-f]+ ([^:]+:[^:]+):',line)
  if resource:current=resource.group(1)
  paths=re.findall(r'(res/[^\s"\)]+)',line)
  for resource_path in paths:
   resource_refs.append({'resource':current,'path':resource_path})
 scan=[x for x in matched if any(p.startswith('assets/russian-travel-source/') for p in x['sourcePaths'])]
 scenes=[x for x in matched if any(re.match(r'assets/travel-.*-scene\.png$',p) for p in x['sourcePaths'])]
 return {'name':apk.name,'size':len(raw),'sha256':sha,'releaseAssetMatches':True,'packageBadging':badging.splitlines()[0],
  'permissions':re.findall(r"uses-permission(?:-sdk-\d+)?: name='([^']+)'",permissions),
  'resourceReferences':[r for r in resource_refs if any(k in r['resource'].lower() for k in ['travel','hero','language','icon','inter','beiruti','vazirmatn'])],
  'resourceReferenceCount':len(resource_refs),
  'composition':dict(totals),'bundle':bundle_info,'fonts':fonts,
  'sourceScanImages':{'count':len(scan),'compressed':sum(i['compressed'] for i in scan),'raw':sum(i['raw'] for i in scan)},
  'oldSceneImages':{'count':len(scenes),'compressed':sum(i['compressed'] for i in scenes)},
  'matchedRepositoryAssets':[x for x in matched if x not in scan],
  'audioCompressedBytesByExtension':dict(media),'payloadPresenceMarkers':probe,'nativeCodePresenceMarkers':native,
  'duplicatePayloadGroups':duplicates[:12],'allDuplicateGroupsCount':len(duplicates),
  'allPossibleRedundantCompressedBytes':sum(d['possibleRedundantCompressedBytes'] for d in duplicates),
  'largestEntries':sorted(files,key=lambda r:r['compressed'],reverse=True)[:20],
  'nativeLibraries':[r for r in files if r['path'].startswith('lib/')],
  'compressionSimulation':{'bundleDeflate6':len(zlib.compress(bundle,6)),'bundleDeflate9':len(zlib.compress(bundle,9)),
    'note':'zlib simulation, not a rebuilt/signed APK; ZIP framing differs. No content removed.'}}

def main():
 p=argparse.ArgumentParser();p.add_argument('--release',required=True);p.add_argument('--apk-dir',required=True);p.add_argument('--output',required=True);p.add_argument('--aapt',required=True);p.add_argument('--notice',action='store_true');a=p.parse_args()
 release=json.loads(Path(a.release).read_text());hashes=collections.defaultdict(list)
 for file in (ROOT/'assets').rglob('*'):
  if file.is_file():hashes[hashlib.sha256(file.read_bytes()).hexdigest()].append(str(file.relative_to(ROOT)))
 assets=[x for x in release['assets'] if x['name'].endswith('.apk')]
 assert len(assets)==6
 report={'releaseTag':release['tag_name'],'targetCommit':release['target_commitish'],'method':'Read exact published APK ZIP entries after matching release SHA256. No rebuild, installation, resource removal or app modification.','byteUnit':'bytes','caveats':['Presence markers do not prove execution or quantify per-feature size.','Identical ZIP payloads can have required distinct resource IDs; duplicate byte totals are an upper bound, not deletion instructions.','Source-asset SHA256 matching misses images transformed by aapt.','Compression estimates are simulations; native startup and signing need tests before changing a release.'],'apks':[audit(Path(a.apk_dir)/asset['name'],asset,hashes,Path(a.aapt)) for asset in assets]}
 Path(a.output).parent.mkdir(parents=True,exist_ok=True);Path(a.output).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 for row in report['apks']:print(row['name'],row['size'],row['composition'], 'source scans',row['sourceScanImages'])
 if a.notice:
  encoded=base64.b64encode(zlib.compress(json.dumps(report,separators=(',',':'),ensure_ascii=False).encode(),9)).decode()
  # Check annotations cap messages at 4096 chars and notices at 10 per step.
  chunks=[encoded[i:i+3900] for i in range(0,len(encoded),3900)]
  assert len(chunks)<=10, 'Report exceeds check-annotation budget; use uploaded artifact.'
  for index,chunk in enumerate(chunks):
   print(f'::notice title=APK_PAYLOAD_AUDIT_{index+1}_OF_{len(chunks)}::'+chunk)
if __name__=='__main__':main()
