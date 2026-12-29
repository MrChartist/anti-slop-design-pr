# The wall of the last room: On Purpose in raised letters, the o a lamp. Drawn in Blender's Cycles, so it is ours and free like the rest.
#   uv venv -p 3.13 v && uv pip install -p v/bin/python bpy fonttools shapely
#   v/bin/python tools/build-lamp.py wide on 3840 2496 24 wide-on.png     (wide or tall, on or off; tall is 1290 3483)
# TTF: Hanken Grotesk (OFL) at weight 680, one weight cut from the variable font with fontTools.
# It prints where the lamp stands, in per cent of the picture: those numbers belong in tools/guide/foot.css.
import bpy,bmesh,sys,os,math
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely import affinity
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
TTF=os.environ.get('TTF','h.ttf')
wide,on,W,H,spp,out=sys.argv[1]=='wide',sys.argv[2]=='on',int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
f=TTFont(TTF);c=f.getBestCmap();u=f['head'].unitsPerEm;gs=f.getGlyphSet();adv=lambda ch:f['hmtx'][c[ord(ch)]][0]/u
g=f['glyf'][c[ord('o')]];ob=[getattr(g,k)/u for k in('xMin','yMin','xMax','yMax')]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def mat(n,col,rough,coat=0,bump=0):
    m=D.materials.new(n);m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.12
    if bump:
        z=t.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=7;z.inputs['Detail'].default_value=9;b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.02;t.links.new(z.outputs['Fac'],b.inputs['Height']);t.links.new(b.outputs['Normal'],p.inputs['Normal'])
    return m
wall=mat('wall',tuple((.15,.175,.215) if on else (.105,.165,.225)),.55,bump=.22);let=mat('let',(.50,.57,.64),.34,coat=.6)
opal=mat('opal',(.86,.88,.9),.18,coat=1)
if on:
    t=opal.node_tree;N=t.nodes.new;L=t.links.new;p=t.nodes['Principled BSDF']
    lw=N('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.45;r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(1,.72,.30,1);e[1].color=(1,.20,.02,1);m=e.new(.55);m.color=(1,.42,.10,1);L(lw.outputs['Facing'],r.inputs['Fac'])
    lp=N('ShaderNodeLightPath');mx=N('ShaderNodeMix');mx.data_type='FLOAT';mx.inputs[2].default_value=11;mx.inputs[3].default_value=2.4;L(lp.outputs['Is Camera Ray'],mx.inputs[0]);L(r.outputs['Color'],p.inputs['Emission Color']);L(mx.outputs[0],p.inputs['Emission Strength'])
bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(wall)
BALL=[];TR=-.022;depth=.11;gap=.10
class Points(BasePen):
    def __init__(s,g):super().__init__(g);s.loops=[]
    def _moveTo(s,p):s.loops.append([p])
    def _lineTo(s,p):s.loops[-1].append(p)
    def _qCurveToOne(s,q,e):p=s.loops[-1][-1];s.loops[-1]+=[tuple((1-k)**2*p[i]+2*k*(1-k)*q[i]+k*k*e[i] for i in(0,1)) for k in(n/40 for n in range(1,41))]
# Blender's own bevel cracks at the tips of r and s, so a letter is built here: its outline with every corner rounded, then ring upon ring over the edge.
def letter(ch,x,y,r=.015,steps=8):
    pen=Points(gs);gs[c[ord(ch)]].draw(pen);loops=pen.loops
    area2=lambda l:sum(l[i-1][0]*l[i][1]-l[i][0]*l[i-1][1] for i in range(len(l)))
    big=max(loops,key=lambda l:abs(area2(l)));sgn=area2(big)>0
    shape=unary_union([Polygon(l).buffer(0) for l in loops if (area2(l)>0)==sgn]).difference(unary_union([Polygon(l).buffer(0) for l in loops if (area2(l)>0)!=sgn]))
    shape=affinity.scale(shape,1/u,1/u,origin=(0,0));k=r*1.35;shape=shape.buffer(-k,quad_segs=48).buffer(k*2-.002,quad_segs=48).buffer(-k+.002,quad_segs=48)
    V=[];M=[];F=[];caps=[];top=2*(depth+.014)
    for ring in [shape.exterior,*shape.interiors]:
        ring=orient(Polygon(ring)).exterior if ring is shape.exterior else ring;out=ring is not None and Polygon(ring).equals(Polygon(shape.exterior))
        n=int(ring.length/.0035);pts=[ring.interpolate(i/n,normalized=True).coords[0] for i in range(n)]
        if (area2(pts)>0)!=out:pts.reverse()
        nor=[]
        for i in range(n):
            (ax,ay),(bx,by)=pts[i-1],pts[(i+1)%n];l=math.hypot(bx-ax,by-ay);nor.append((-(by-ay)/l,(bx-ax)/l))
        rows=[(0,0,0)]+[(r*(1-math.cos(s)),top-r+r*math.sin(s),s) for s in(j/steps*math.pi/2 for j in range(steps+1))];base=len(V)
        for d,zz,s in rows:V+=[(p[0]+q[0]*d,p[1]+q[1]*d,zz) for p,q in zip(pts,nor)];M+=[(-q[0]*math.cos(s),-q[1]*math.cos(s),math.sin(s)) for q in nor]
        F+=[(base+j*n+i,base+j*n+(i+1)%n,base+(j+1)*n+(i+1)%n,base+(j+1)*n+i) for j in range(len(rows)-1) for i in range(n)];caps.append([base+(len(rows)-1)*n+i for i in range(n)])
    flat=[i for l in caps for i in l];F+=[tuple(flat[i] for i in tri) for tri in tessellate_polygon([[Vector((V[i][0],V[i][1],0)) for i in l] for l in caps])]
    me=D.meshes.new(ch);me.from_pydata(V,[],F);b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free();me.shade_smooth();me.normals_split_custom_set_from_vertices(M);me.materials.append(let)
    o=D.objects.new(ch,me);sc.collection.objects.link(o);o.location=(x,y,gap)
def word(w,x,y):
    for ch in w:
        if ch=='*':
            x+=.016
            R=(ob[3]-ob[1])/2*1.03;cx=x+(ob[0]+ob[2])/2;cy=y+(ob[1]+ob[3])/2
            bpy.ops.mesh.primitive_uv_sphere_add(segments=160,ring_count=80,radius=R,location=(cx,cy,gap+R*1.02));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(opal);BALL.append((cx,cy,R))
            bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=R*.42,depth=gap+.06,location=(cx,cy,(gap+.06)/2));bpy.context.object.data.materials.append(let)
            x+=adv('o')+TR+.052;continue
        letter(ch,x,y);x+=adv(ch)+TR
    return x
sp=.22
if wide:
    e=word('On',0,0);X=word('Purp*se',e+sp,0);cx,cy,vw=X/2,-.36,X/.955
else:
    word('On',0,1.0);X=word('Purp*se',0,0);cx,cy,vw=X/2,-.02,X/.89
cam=D.cameras.new('c');co=D.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
dist=vw*1.5;cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=36*(dist-.3)/vw;vh=vw*H/W;top=(.70 if wide else 1.70)+(.058 if wide else .125)*vw;co.location=(cx,cy,dist);cam.shift_y=(top-vh/2-cy)/vw*(dist-.3)/dist
sc.render.resolution_x,sc.render.resolution_y=W,H
def area(loc,rot,size,power,col):
    l=D.lights.new('a','AREA');l.size=size;l.energy=power;l.color=col;o=D.objects.new('a',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;return o
if on:
    bx,by,R=BALL[0];l=D.lights.new('g','POINT');l.energy=26;l.shadow_soft_size=.2;l.color=(1,.58,.27);o=D.objects.new('g',l);sc.collection.objects.link(o);o.location=(bx,by,gap+R*2+.75)
# the night outside: a cool window high on the left
area((cx-3.4,cy+4.2,3.2),(math.radians(-52),math.radians(-38),0),1.6,130 if on else 115,(.55,.74,1))
area((cx+4.5,cy+1.5,4),(math.radians(-15),math.radians(48),0),3,12 if on else 18,(.6,.75,1))
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.5,.75,1);w.node_tree.nodes['Background'].inputs[1].default_value=.12
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=spp;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.015;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('T','4'))
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.7 if on else 0
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='16';sc.render.filepath=out
from bpy_extras.object_utils import world_to_camera_view as v
bpy.context.view_layer.update();bx,by,R=BALL[0];a=v(sc,co,Vector((bx,by,gap+R)));b=v(sc,co,Vector((bx+R,by,gap+R)));print('BALL',round(a.x*100,3),round((1-a.y)*100,3),'r%',round((b.x-a.x)*100,3))
if os.environ.get('CROP'):
    sc.render.use_border=sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=map(float,os.environ['CROP'].split(','))
bpy.ops.render.render(write_still=True)
