"""Authoritative measured geometry JSON -> runtime scene JSON. Never edits art/animation."""
from pathlib import Path
import json,hashlib,math
H=Path(__file__).resolve().parent;A=H/'project/assets/painted'
def valid_polygon(points):
 assert isinstance(points,list) and len(points)>=3,'Polygon needs at least three vertices'
 assert all(isinstance(p,list) and len(p)==2 and all(isinstance(n,(int,float)) and math.isfinite(n) for n in p) for p in points),'Invalid polygon coordinates'
 area=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(points,points[1:]+points[:1])))/2
 assert area>.01,'Zero-area polygon'
def apply_file(path,room):
 patch=json.loads((H/'geometry'/f'{room}.json').read_text());s=json.loads(Path(path).read_text())
 assert s['background']['sha256']==patch['background_sha256'],'Geometry belongs to a different image'
 assert hashlib.sha256((A/s['background']['file']).read_bytes()).hexdigest()==patch['background_sha256'],'Background bytes changed; explicitly remeasure/update the geometry first'
 for k,v in patch.get('scene_fields',{}).items():s[k]=v
 ids={o['id'] for o in s['objects']};assert ids==set(patch['objects']),'Every object must have explicit geometry'
 for obj in s['objects']:
  definition=patch['objects'][obj['id']]
  assert all(k in definition for k in ['visible_polygon','collider_polygon','occlusion']),'Explicit geometry required for every object'
  valid_polygon(definition['collider_polygon'])
  if definition['visible_polygon']:valid_polygon(definition['visible_polygon'])
  else:assert definition['occlusion'].get('reason'),'Empty visual geometry needs an explicit offscreen reason'
  for poly in definition['occlusion']['polygons']:valid_polygon(poly)
  line=definition['occlusion']['depth_segment'];assert len(line)==2 and line[1][0]>line[0][0],'Depth line must run left to right'
  for leaf in definition.get('moving_leaf_occlusion',[]):valid_polygon(leaf['polygon_local'])
  if 'passage' in definition:valid_polygon(definition['passage']['exit_polygon'])
  obj.update(definition)
 s['geometry_contract']={'version':1,'source':f'geometry/{room}.json','method':patch.get('basis','Authoritative geometry controls masks, physics and transitions.'),'objects_complete':True}
 Path(path).write_text(json.dumps(s,indent=2)+'\n')
 return s

def apply_all():
 for name,room in [('scene.json','T02'),('n03_scene.json','N03'),('s04_scene.json','S04')]:apply_file(A/name,room)
if __name__=='__main__':apply_all();print('Geometry applied from authoritative T02/N03 JSON; artwork unchanged.')
