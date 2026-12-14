"""Run with UnrealEditor-Cmd -run=pythonscript. Imports prepared CC0 maps and builds runtime materials."""
import unreal as u
from pathlib import Path
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
art=root/'Saved'/'Maps'
path='/Game/Relay'
tools=u.AssetToolsHelpers.get_asset_tools()
lib=u.EditorAssetLibrary
edit=u.MaterialEditingLibrary
lib.make_directory(path)
tex={}
for src in sorted(art.glob('*.png')):
    name='T_'+src.stem
    if not lib.does_asset_exist(path+'/'+name):
        job=u.AssetImportTask()
        for k,v in dict(automated=True,save=True,filename=str(src),destination_path=path,destination_name=name,replace_existing=True).items():
            job.set_editor_property(k,v)
        tools.import_asset_tasks([job])
    t=lib.load_asset(path+'/'+name)
    assert t,name
    if name.endswith('N'):
        t.set_editor_property('compression_settings',u.TextureCompressionSettings.TC_NORMALMAP)
        t.set_editor_property('srgb',False)
    elif name.endswith('R'):
        t.set_editor_property('compression_settings',u.TextureCompressionSettings.TC_MASKS)
        t.set_editor_property('srgb',False)
    lib.save_loaded_asset(t)
    tex[src.stem]=t

def node(kind,x,y,**props):
    n=edit.create_material_expression(m,getattr(u,'MaterialExpression'+kind),x,y)
    for k,v in props.items(): n.set_editor_property(k,v)
    return n
def link(a,b,k,out=''):
    assert edit.connect_material_expressions(a,out,b,k),str((a,b,k))
def pin(n,name,out=''):
    assert edit.connect_material_property(n,out,getattr(u.MaterialProperty,'MP_'+name)),name
def scalar(name,v,y):
    return node('ScalarParameter',-680,y,parameter_name=name,default_value=v)
def mul(a,b,x,y):
    p=node('Multiply',x,y)
    link(a,p,'A')
    link(b,p,'B')
    return p
def sample(k,x,y):
    mode='NORMAL' if k.endswith('N') else 'MASKS' if k.endswith('R') else 'COLOR'
    return node('TextureSample',x,y,texture=tex[k],sampler_type=getattr(u.MaterialSamplerType,'SAMPLERTYPE_'+mode))
for k in ['glow','rain','plain','storm','asphalt','aged','rock','steel','worn']:
    name='M_'+k
    if lib.does_asset_exist(path+'/'+name):
        m=lib.load_asset(path+'/'+name)
        edit.delete_all_material_expressions(m)
    else:
        m=tools.create_asset(name,path,u.Material,u.MaterialFactoryNew())
    m.set_editor_property('two_sided',True)
    m.set_editor_property('used_with_instanced_static_meshes',True)
    tint=node('VectorParameter',-650,-460,parameter_name='Tint',default_value=u.LinearColor(1,1,1,1))
    if k in ('glow','rain','storm'):
        m.set_editor_property('shading_model',u.MaterialShadingModel.MSM_UNLIT)
        if k=='rain':
            m.set_editor_property('blend_mode',u.BlendMode.BLEND_ADDITIVE)
            pin(scalar('Alpha',0.24,260),'OPACITY')
        if k=='storm':
            m.set_editor_property('is_sky',True)
            t=sample(k,-420,-140)
            uv=node('Custom',-800,-150,code='float3 d = normalize(-CameraVector); return float2(atan2(d.y,d.x)*0.15915494+0.5,acos(clamp(d.z,-1.0,1.0))*0.31830989);',output_type=u.CustomMaterialOutputType.CMOT_FLOAT2)
            ci=u.CustomInput()
            ci.set_editor_property('input_name','CameraVector')
            uv.set_editor_property('inputs',[ci])
            link(node('CameraVectorWS',-1130,-130),uv,'CameraVector')
            link(uv,t,'UVs')
            tint=mul(tint,t,-200,-180)
        pin(tint,'EMISSIVE_COLOR')
    else:
        if k!='plain':
            uv=node('TextureCoordinate',-1260,230)
            uv=mul(uv,scalar('Repeat',1,790),-970,100)
            t=sample(k,-670,-220)
            n=sample(k+'N',-670,140)
            link(uv,t,'UVs')
            link(uv,n,'UVs')
            pin(n,'NORMAL')
            tint=mul(tint,t,-250,-240)
        pin(tint,'BASE_COLOR')
        rough=scalar('Rough',0.35,580)
        if k+'R' in tex:
            t=sample(k+'R',-670,380)
            link(uv,t,'UVs')
            rough=mul(t,rough,-225,470)
        pin(rough,'ROUGHNESS')
        pin(scalar('Metal',0.15,690),'METALLIC')
    edit.recompile_material(m)
    lib.save_loaded_asset(m,False)
    u.log('RELAY MATERIAL '+k)
u.log('RELAY MATERIALS COMPLETE')
