"""Cut the main character out of a film still for the ThumbnailFilm composition.
python3 tools/thumb_cut.py still.png out.png [--crop x0,x1] [--flip] [--shade "x,y x,y …"] [--fade x0,x1]
--shade: polygon (pixels inside the crop) of something in front of him that sinks into shadow; --fade: he goes into darkness between these x.
Needs ~/.u2net/u2net_human_seg.onnx, onnxruntime, opencv. Output stays out of git (film stills)."""
import argparse, os
import cv2, numpy as np, onnxruntime as ort
a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('out'); a.add_argument('--crop'); a.add_argument('--flip', action='store_true'); a.add_argument('--shade'); a.add_argument('--fade')
a = a.parse_args(); im = cv2.imread(a.src)
if a.crop: x0, x1 = map(int, a.crop.split(',')); im = im[:, x0:x1]
s = ort.InferenceSession(os.path.expanduser('~/.u2net/u2net_human_seg.onnx'))
x = (cv2.cvtColor(cv2.resize(im, (320, 320), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB) / 255. - [.485, .456, .406]) / [.229, .224, .225]
m = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype('f')})[0][0, 0]
m = cv2.resize((m - m.min()) / (m.max() - m.min()), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC)
m = np.clip((m - .35) / .5, 0, 1).astype('f')
im = im.astype('f')
h, w = m.shape
if a.shade:
    p = np.zeros((h, w), 'f'); cv2.fillPoly(p, [np.array([list(map(int, q.split(','))) for q in a.shade.split()])], 1); p = cv2.GaussianBlur(p, (0, 0), 11)
    im = im * (1 - p[..., None]) + np.array([20, 20, 20], 'f') * p[..., None]; m = np.maximum(m, p)
m = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5))), (0, 0), 1.6)
if a.fade:
    f0, f1 = map(int, a.fade.split(',')); k = np.clip((np.arange(w) - f0) / (f1 - f0), 0, 1); k = (k * k * (3 - 2 * k)).astype('f')
    im = im * (1 - k[None, :, None]); m = np.maximum(m, k[None])
o = np.dstack([im, m * 255]).clip(0, 255).astype('uint8')
if a.flip: o = o[:, ::-1]
cv2.imwrite(a.out, cv2.resize(o, None, fx=1.25, fy=1.25, interpolation=cv2.INTER_LANCZOS4))
