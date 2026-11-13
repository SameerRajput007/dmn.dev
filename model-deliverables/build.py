import bpy, math, random, os, json
from mathutils import Vector, Matrix
ROOT=os.environ.get('SPACECRAFT_OUTPUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'generated'))
random.seed(19)

def mat(name,c,metal=.65,rough=.43,emission=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emission:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emission
 return m

def mesh(name,verts,faces,material,bevel=0):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);ob.data.materials.append(material)
 if bevel:
  mod=ob.modifiers.new('Machined edges','BEVEL');mod.width=bevel;mod.segments=2
  bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.modifier_apply(modifier=mod.name);ob.select_set(False)
 return ob

def box(name,loc,scale,material,bevel=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
 if bevel:
  m=o.modifiers.new('Armor chamfer','BEVEL');m.width=min(bevel,min(scale)*.25);m.segments=2;bpy.ops.object.modifier_apply(modifier=m.name)
 o.select_set(False);return o

def hull(name,x,stations,material):
 # each ring: y, halfwidth, bottom, top; eight-sided beveled profile
 verts=[]
 for y,w,lo,hi in stations:
  dz=(hi-lo)*.22
  verts.extend([(x-w*.72,y,hi),(x+w*.72,y,hi),(x+w,y,hi-dz),(x+w,y,lo+dz),(x+w*.72,y,lo),(x-w*.72,y,lo),(x-w,y,lo+dz),(x-w,y,hi-dz)])
 faces=[tuple(range(7,-1,-1))]
 for i in range(len(stations)-1):
  for j in range(8):faces.append((i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j))
 faces.append(tuple(range((len(stations)-1)*8,len(stations)*8)))
 return mesh(name,verts,faces,material,.025)

def plate(name,outline,z,thickness,material):
 n=len(outline);v=[(x,y,z) for x,y in outline]+[(x,y,z+thickness) for x,y in outline]
 f=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(name,v,f,material,.025)

def tube(name,x,y,z,r,length,material,inner):
 # Actual recessed opening: annular lip, inner wall, dark back cap.
 seg=32;verts=[]
 for yy,rr in [(y-length*.5,r*.92),(y+length*.5,r),(y+length*.5,r*.76),(y+length*.5-length*.33,r*.74)]:
  verts += [(x+math.cos(i*2*math.pi/seg)*rr,yy,z+math.sin(i*2*math.pi/seg)*rr) for i in range(seg)]
 faces=[]
 for ring in range(3):
  for i in range(seg):faces.append((ring*seg+i,ring*seg+(i+1)%seg,(ring+1)*seg+(i+1)%seg,(ring+1)*seg+i))
 mesh(name,verts,faces,material)
 mesh(name+' recessed interior',verts[seg*3:], [tuple(range(seg))],inner)
 for i in range(12):
  a=i*math.tau/12;o=box(name+' nozzle rib', (x+math.cos(a)*r*.96,y+length*.22,z+math.sin(a)*r*.96),(.045,length*.45,.07),metal,.01);o.rotation_euler.y=-a

def fin(name,x,y,z,side,material):
 verts=[(x,y,z),(x,y+1.8,z),(x+side*.42,y+1.4,z+1.65),(x+side*.42,y+.65,z+1.8)]
 v=verts+[(a+.08,b,c) for a,b,c in verts];return mesh(name,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],material,.025)

def reset():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)

def capital():
 reset()
 olive=[mat('Olive armor '+str(i),(.19+i*.013,.205+i*.012,.14+i*.009)) for i in range(5)]
 for side in [-1,1]:
  x=side*2.15
  hull('Long armored hull',x,[(-5.8,.96,-.50,.38),(-4.7,1.08,-.65,.68),(-1,1.04,-.7,.83),(2.8,1.07,-.56,1.05),(4.8,.8,-.3,.85)],olive[1])
  hull('Lower keel',x,[(-4.9,.72,-.84,-.35),(2.7,.86,-.88,-.3),(4.6,.65,-.65,-.2)],dark)
  for j,y in enumerate([-4.5,-3.25,-1.9,-.55,.8,2.15,3.5]):
   height=.72 if y<-.8 else 1.06
   hull('Segmented dorsal armor',x,[(y-.57,.86,height-.25,height),(y+.48,.90,height-.22,height+.10)],olive[j%5])
   box('Dorsal recessed panel',(x,y,height+.105),(.82,.72,.035),dark,.01)
   box('Deck spine',(x,y,height+.14),(.46,.54,.045),olive[(j+2)%5],.012)
   for dx in [-.65,.65]:
    box('Top reinforcing strip',(x+dx,y,height+.09),(.11,1.0,.05),metal,.01)
   for dd in [-1,1]:
    xx=x+dd*1.01
    box('Side armor panel',(xx,y,.0),(.09,1.02,.58),olive[(j+1)%5],.02)
    box('Inset side vent',(xx+dd*.052,y,-.04),(.028,.66,.28),dark,.005)
    for k in range(6):box('Vent slat',(xx+dd*.071,y-.27+k*.11,-.04),(.025,.026,.24),metal,.005)
  # Heavy pronged bow armor, with parallel exposed spars.
  for yy in [-5.25,-5.65]:box('Layered bow collar',(x,yy,.18),(2.2,.26,.67),olive[3],.06)
  for dx in [-.66,0,.66]:
   box('Forward structural spar',(x+dx,-6.35,-.24),(.13,1.65,.17),dark,.015)
   box('Spar end cap',(x+dx,-7.13,-.24),(.15,.13,.19),metal,.01)
  # Raised rear superstructure, layered and buttressed.
  hull('Rear armored tower',x,[(2.25,.94,.7,1.42),(3.6,.99,.7,1.62),(4.5,.68,.65,1.25)],olive[0])
  box('Rear radiator',(x,3.1,1.52),(1.25,1.2,.12),dark)
  for k in range(9):box('Radiator fins',(x,2.65+k*.11,1.61),(1.18,.045,.06),olive[4],.01)
  for dx in [-.48,.48]:tube('Capital thruster',x+dx,4.75,.05,.34,.7,metal,engine)
  for j in range(4):
   box('Hull service module',(x+side*1.12,.0+j*.7,.38),(.21,.38,.34),olive[0])
  fin('Rear canted stabilizer',x+side*.68,3.0,.65,side,metal)
 # Rear cross-bridge deliberately leaves the full forward center channel open.
 hull('Central command body',0,[(-1.4,.48,-.16,.40),(-.2,.84,-.22,.68),(2.1,1.6,-.32,.84),(3.8,1.7,-.3,.65)],olive[2])
 box('Rear cross bridge',(0,2.3,.05),(5.2,1.5,.65),olive[0],.14)
 for side in [-1,1]:
  box('Structural link',(side*1.1,.35,.12),(1.8,.7,.4),metal,.06)
  for i in range(4):box('Command deck rib',(side*.5,.0+i*.6,.72),(.24,.4,.08),olive[4],.015)
 box('Bridge glazing',(0,-1.18,.45),(.65,.16,.18),glass,.025)
 for side in [-1,1]:box('Navigation beacon',(side*.4,-1.27,.48),(.07,.08,.07),green,.01)
 for x in [-2.15,0,2.15]:
  box('Antenna root',(x,3.3,1.78),(.2,.28,.15),dark)
  box('Antenna mast',(x,3.3,2.0),(.025,.025,.4),metal,.005)
 return '01-twin-hull-capital-ship'

def fighter():
 reset();gray=[mat('Titanium armor '+str(i),(.29+i*.02,.34+i*.021,.36+i*.021),.7,.4) for i in range(4)]
 hull('Central fuselage',0,[(-4.9,.12,-.25,.03),(-4.1,.35,-.35,.4),(-2.5,.65,-.43,.70),(-.4,.9,-.5,.78),(1.8,.86,-.48,.76),(3.0,.54,-.23,.5)],gray[1])
 hull('Ventral keel',0,[(-4.35,.19,-.42,-.17),(-1.4,.46,-.63,-.3),(2.6,.45,-.48,-.2)],dark)
 # Faceted elongated cockpit, with a solid frame and separate dark inset glass.
 hull('Canopy frame',0,[(-3.95,.25,.25,.42),(-2.85,.45,.42,1.00),(-1.15,.48,.62,1.13),(-.65,.3,.58,.84)],metal)
 hull('Smoked cockpit glazing',0,[(-3.75,.18,.44,.49),(-2.75,.35,.61,1.035),(-1.22,.38,.79,1.16),(-.82,.23,.76,.89)],glass)
 for y,z,w in [(-2.78,1.04,.73),(-1.7,1.15,.78)]:box('Canopy cross brace',(0,y,z),(w,.075,.055),gray[0],.01)
 for side in [-1,1]:
  # Swept wing, shoulder fairings and layered upper panels.
  shape=[(side*.65,-2.0),(side*1.65,-1.1),(side*3.5,.1),(side*3.55,1.55),(side*1.8,2.6),(side*.7,2.4)]
  plate('Swept wing',shape,-.10,.25,gray[1])
  inset=[(side*1.15,-.8),(side*1.65,-.4),(side*2.85,.35),(side*2.9,1.3),(side*1.6,2.1),(side*1.03,1.6)]
  plate('Wing upper armor',inset,.17,.10,gray[2])
  hull('Shoulder fairing',side*1.22,[(-1.8,.18,.10,.28),(-.3,.55,.10,.65),(1.55,.50,.1,.77),(2.6,.25,.08,.36)],gray[0])
  plate('Wing panel inset',[(side*1.4,-.3),(side*1.8,.0),(side*2.55,.65),(side*2.3,1.12),(side*1.4,.75)],.285,.025,metal)
  # Large flank pods have ribbed bodies, annular mouths and recessed turbines.
  x=side*3.15
  hull('Engine pylon',x,[(.0,.50,-.03,.58),(1.75,.55,-.05,.69),(2.4,.4,-.13,.40)],gray[0])
  tube('Fighter engine',x,.75,-.28,.64,1.8,metal,dark)
  # A second front-facing recessed mouth.
  before=set(bpy.data.objects)
  tube('Forward intake',0,0,0,.58,.45,metal,dark)
  for ob in set(bpy.data.objects)-before:
   ob.matrix_world = Matrix.Translation((x,-.3,-.28)) @ Matrix.Rotation(math.pi,4,'Z') @ ob.matrix_world
  for i in range(8):
   a=i*math.tau/8
   box('Engine axial reinforcement',(x+math.cos(a)*.61,.6,-.28+math.sin(a)*.61),(.08,1.05,.08),gray[0],.012)
  fin('Canted tail fin',side*1.25,1.1,.47,side,gray[1])
  # Inset fin panel on outer face.
  v=[(side*1.31,1.38,.75),(side*1.31,2.55,.75),(side*1.62,2.45,1.90),(side*1.62,1.94,2.02)]
  mesh('Tail inset',v,[(0,1,2,3)],gray[0])
  box('Wing red marking',(side*2.3,.1,.31),(.38,.07,.015),red,.005)
  box('Wing position light',(side*3.5,1.48,.23),(.1,.1,.06),red if side<0 else green,.01)
  for j in range(5):
   box('Shoulder vent',(side*1.2,.5+j*.19,.78),(.47,.08,.04),dark,.006)
  for y in [-3.5,-2.1,-.6,.8,2.0]:
   box('Fuselage access panel',(side*.67,y,.11),(.03,.42,.23),gray[0],.007)
  box('Weapon housing',(side*.7,-3.1,-.2),(.2,1.15,.28),metal,.03)
  box('Weapon barrel',(side*.7,-3.95,-.19),(.07,.8,.07),dark,.005)
 box('Nose sensor',(0,-4.87,-.10),(.16,.08,.13),glass,.02)
 return '02-twin-engine-fighter'

metal=mat('Dark gunmetal',(.13,.16,.17),.8,.35)
dark=mat('Recesses and graphite',(.035,.045,.05),.35,.62)
glass=mat('Smoked cockpit glass',(.025,.055,.065),.65,.18)
engine=mat('Engine core',(.08,.22,.30),.5,.4,.5)
red=mat('Muted red markings',(.5,.07,.045),.4,.45)
green=mat('Navigation green',(.08,.8,.42),.3,.25,1.8)

def camera_at(loc,target):
 bpy.ops.object.camera_add(location=loc);cam=bpy.context.object;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=17;bpy.context.scene.camera=cam;return cam

def save(name):
 dest=ROOT+'/'+name;os.makedirs(dest,exist_ok=True)
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
 # Consolidate by material for efficient browser draw calls, keeping material slots.
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();model=bpy.context.object;model.name=name
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 bpy.ops.export_scene.gltf(filepath=dest+'/'+name+'.glb',export_format='GLB',use_selection=True,export_yup=True,export_apply=True)
 model.select_set(False)
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
 scene.world.color=(.28,.28,.28)
 for loc,power,size in [((4,-6,12),2100,8),((-8,-1,7),1600,7),((0,8,10),2500,6)]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
 cam=camera_at((13,-17,13),(0,-.5,.0));cam.data.ortho_scale=17 if name.startswith('01') else 13
 scene.render.resolution_x=1400;scene.render.resolution_y=1050;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
 scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.055,.065,.08,1)
 scene.view_settings.view_transform='AgX'
 bpy.ops.wm.save_as_mainfile(filepath=dest+'/'+name+'.blend')
 scene.render.filepath=dest+'/preview.png';bpy.ops.render.render(write_still=True)
 cam.location=(-10,13,10);cam.rotation_euler=(Vector((0,-.5,0))-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=dest+'/rear-preview.png';bpy.ops.render.render(write_still=True)
 print('MODEL_DONE',name, len(model.data.vertices),len(model.data.polygons),flush=True)

save(capital());save(fighter())
