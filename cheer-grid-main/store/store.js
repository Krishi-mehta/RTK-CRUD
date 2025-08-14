"use client";

// import { centerCanvas } from "@/fabric/fabric-utils";
// import { saveCanvasState } from "@/services/design-service";
// import { debounce } from "lodash";

const { create } = require("zustand");

export const useEditorStore = create((set, get) => {
  return {
    fabricCanvas: null,
    setFabricCanvas: (canvas) => {
      set({ canvas });
      // if(canvas){
      //   centerCanvas(canvas)
      // }
    },

    resetStore:()=>{
      set({fabricCanvas:null})
    }
  };
});
