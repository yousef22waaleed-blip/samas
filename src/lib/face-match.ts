/**
 * On-device face matching for passport control.
 *
 * Uses @vladmandic/face-api (TensorFlow.js) entirely in the browser: no photo leaves the device.
 * Each face is turned into a 128-number descriptor; two descriptors closer than THRESHOLD
 * (Euclidean distance) are treated as the same person. The library and the ~12 MB of model
 * weights in /public/models load only when the passport step needs them.
 */
type FaceApi = typeof import("@vladmandic/face-api");

/** Below this distance two faces are the same person. 0.6 is the library's usual value; passport photos are stricter. */
export const THRESHOLD = 0.55;
const MODELS = `${import.meta.env.BASE_URL}models`;

let loading: Promise<FaceApi> | null = null;

export function loadFaceModels(): Promise<FaceApi> {
  if (!loading) {
    loading = (async () => {
      const faceapi = await import("@vladmandic/face-api");
      // the bundled TensorFlow.js picks WebGL when it can; wait for its backend before loading weights
      await (faceapi.tf as unknown as { ready: () => Promise<void> }).ready();
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODELS),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODELS),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODELS),
      ]);
      return faceapi;
    })().catch((e) => {
      loading = null; // allow a retry after a failed download
      throw e;
    });
  }
  return loading;
}

export type FaceBox = { x: number; y: number; w: number; h: number }; // fractions of the image, 0–1
export type FaceResult = { descriptor: Float32Array; box: FaceBox; faces: number };

/** Finds the largest face in an image or canvas. Returns null when there is none. */
export async function describeFace(input: HTMLImageElement | HTMLCanvasElement): Promise<FaceResult | null> {
  const faceapi = await loadFaceModels();
  const found = await faceapi
    .detectAllFaces(input, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.4 }))
    .withFaceLandmarks()
    .withFaceDescriptors();
  if (!found.length) return null;
  const main = found.reduce((a, b) => (b.detection.box.area > a.detection.box.area ? b : a));
  const W = input instanceof HTMLImageElement ? input.naturalWidth : input.width;
  const H = input instanceof HTMLImageElement ? input.naturalHeight : input.height;
  const b = main.detection.box;
  return {
    descriptor: main.descriptor,
    box: { x: b.x / W, y: b.y / H, w: b.width / W, h: b.height / H },
    faces: found.length,
  };
}

export async function faceDistance(a: Float32Array, b: Float32Array): Promise<number> {
  const faceapi = await loadFaceModels();
  return faceapi.euclideanDistance(a, b);
}

/** Loads an image from a URL (object URL, data URL or CORS-enabled remote) ready for pixel access. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image could not be loaded"));
    img.src = src;
  });
}
