"""Install the complete metric_render_check ZIP as a legacy Blender add-on."""
bl_info = {
    "name": "Metric Render Check",
    "author": "Metric Architects",
    "version": (1, 2, 0),
    "blender": (4, 2, 0),
    "location": "Image Editor > Sidebar > Metric",
    "category": "Render",
}

import base64
import tempfile
import webbrowser
from pathlib import Path
import bpy


def build_viewer(paths, root):
    sources = []
    for path in paths:
        mime = {".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg", ".webp": "webp"}.get(path.suffix.lower())
        if not mime or not path.is_file():
            raise ValueError("Choose two PNG, JPEG or WebP files")
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        sources.append("data:image/" + mime + ";base64," + encoded)
    import json
    page = (root / "index.html").read_text(encoding="utf8").split('<script src="app.js')[0]
    script = (root / "app.js").read_text(encoding="utf8").replace("</script>", r"<\/script>")
    loader = """
    Promise.all(SOURCES.map(async (src,i)=>{
      const img=new Image()
      img.src=src
      await img.decode()
      if(img.width*img.height>17000000||Math.max(img.width,img.height)>16384)throw Error('Image too large')
      return {img,name:'Blender '+(i?'B':'A')}
    })).then(images=>{
      pair=images
      $('demo').hidden=true
      prepare()
    }).catch(()=>{$('err').textContent='Check image format and size (17 MP maximum)'})
    """.replace("SOURCES", json.dumps(sources))
    return page + "<script>" + script + "\n" + loader + "</script></html>"


class METRIC_OT_compare(bpy.types.Operator):
    bl_idname = "metric.compare"
    bl_label = "Compare in Browser"
    bl_description = "Write an offline viewer with both images to the Blender session temp folder"

    def execute(self, context):
        scene = context.scene
        paths = [Path(bpy.path.abspath(s)) for s in (scene.metric_a, scene.metric_b)]
        try:
            html = build_viewer(paths, Path(__file__).resolve().parent)
            with tempfile.NamedTemporaryFile(mode="w", encoding="utf8", dir=bpy.app.tempdir,
                                             prefix="metric-", suffix=".html", delete=False) as out:
                out.write(html)
            if not webbrowser.open(Path(out.name).resolve().as_uri()):
                self.report({"WARNING"}, "Open " + out.name)
        except (OSError, ValueError) as error:
            self.report({"ERROR"}, str(error))
            return {"CANCELLED"}
        return {"FINISHED"}


class METRIC_PT_compare(bpy.types.Panel):
    bl_label = "Metric Render Check"
    bl_idname = "METRIC_PT_compare"
    bl_space_type = "IMAGE_EDITOR"
    bl_region_type = "UI"
    bl_category = "Metric"

    def draw(self, context):
        self.layout.prop(context.scene, "metric_a")
        self.layout.prop(context.scene, "metric_b")
        self.layout.operator("metric.compare")
        self.layout.label(text="Temp file embeds both images.")


def register():
    for cls in (METRIC_OT_compare, METRIC_PT_compare):
        bpy.utils.register_class(cls)
    for key, label in (("metric_a", "Original A"), ("metric_b", "Revision B")):
        setattr(bpy.types.Scene, key, bpy.props.StringProperty(
            name=label, subtype="FILE_PATH", options={"SKIP_SAVE"}))


def unregister():
    del bpy.types.Scene.metric_a, bpy.types.Scene.metric_b
    for cls in (METRIC_PT_compare, METRIC_OT_compare):
        bpy.utils.unregister_class(cls)
