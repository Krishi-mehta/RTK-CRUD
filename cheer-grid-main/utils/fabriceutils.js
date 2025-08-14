'use client'
import * as fabric from "fabric";
import { saveAs } from "file-saver";
export const AddTextToCanvas = async (
  canvas,
  texts,
  options = {},
  withBackground = false
) => {
  if (!canvas) {
    return null;
  }

  try {
    const { IText } = await import("fabric");
    const defaultProps = {
      left: 100,
      fontSize: 24,
      top: 100,
      fontFamily: "Arial",
      fill: "#000000",
      padding: withBackground ? 10 : 0,
      textAlign: "left",
      id: `text-${Date.now()}`,
    };
    const text = new IText(texts, {
      ...defaultProps,
      ...options,
      editable: true,
    });
    text.set("editable", true);

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
    return text;
  } catch (error) {
    console.log("error adding text to canvas", error);
    return null;
  }
};

export function exportAsPng(canvas, fileName = "png fileName", options = {}) {
  if (!canvas) {
    return;
  }
  try {
    const defaultOptions = {
      format: "png",
      quality: 1,
      multiplier: 1,
      enableRetinaScaling: true,
      ...options,
    };
    const dataURL = canvas.toDataURL({
      defaultOptions,
    });
    saveAs(dataURL, `${fileName}.png`);
  } catch (error) {
    toast.error("something went wrong");
    return false;
  }
}