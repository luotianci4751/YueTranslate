#!/usr/bin/env node
/**
 * Fetches official prebuilt ARM64 (arm64-v8a) native inference libraries:
 * - ONNX Runtime Android 1.20.0 (MIT)
 * - Sherpa-ONNX Android 1.10.35 (Apache-2.0)
 * - ONNX Runtime GenAI Android 0.6.0 (MIT)
 * - Kotlin Stdlib 1.9.24 (Apache-2.0)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIBS_DIR = path.join(ROOT, 'native_libs');
const READY_LIB = path.join(LIBS_DIR, 'ready', 'lib', 'arm64-v8a');
const READY_JARS = path.join(LIBS_DIR, 'ready', 'jars');

fs.mkdirSync(READY_LIB, { recursive: true });
fs.mkdirSync(READY_JARS, { recursive: true });

const DOWNLOADS = [
  ['ort120.aar', 'https://repo1.maven.org/maven2/com/microsoft/onnxruntime/onnxruntime-android/1.20.0/onnxruntime-android-1.20.0.aar'],
  ['sherpa.aar', 'https://github.com/k2-fsa/sherpa-onnx/releases/download/v1.10.35/sherpa-onnx-1.10.35.aar'],
  ['ort_genai.aar', 'https://github.com/microsoft/onnxruntime-genai/releases/download/v0.6.0/onnxruntime-genai-android-0.6.0.aar'],
  ['kotlin-stdlib.jar', 'https://repo1.maven.org/maven2/org/jetbrains/kotlin/kotlin-stdlib/1.9.24/kotlin-stdlib-1.9.24.jar']
];

async function download(fileName, url) {
  const dest = path.join(LIBS_DIR, fileName);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 100000) {
    console.log('[skip]', fileName);
    return;
  }
  console.log('[fetch]', fileName, '<-', url);
  const resp = await fetch(url, { redirect: 'follow' });
  if (!resp.ok) throw new Error(`${fileName}: HTTP ${resp.status}`);
  const buf = Buffer.from(await resp.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log('[ok]', fileName, (buf.length / 1048576).toFixed(2), 'MB');
}

for (const [fn, url] of DOWNLOADS) {
  await download(fn, url);
}

const pyScript = `
import zipfile, os

libs = ${JSON.stringify(LIBS_DIR)}
ready_lib = ${JSON.stringify(READY_LIB)}
ready_jars = ${JSON.stringify(READY_JARS)}

def clean_jar(src_bytes, dst_path):
    tmp = dst_path + ".tmp"
    open(tmp, "wb").write(src_bytes)
    with zipfile.ZipFile(tmp) as zin, zipfile.ZipFile(dst_path, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            if item.filename.startswith("META-INF/versions/") or item.filename.endswith("module-info.class"):
                continue
            zout.writestr(item, zin.read(item.filename))
    os.remove(tmp)

with zipfile.ZipFile(os.path.join(libs, "ort120.aar")) as z:
    clean_jar(z.read("classes.jar"), os.path.join(ready_jars, "ort.jar"))
    open(os.path.join(ready_lib, "libonnxruntime.so"), "wb").write(z.read("jni/arm64-v8a/libonnxruntime.so"))
    open(os.path.join(ready_lib, "libonnxruntime4j_jni.so"), "wb").write(z.read("jni/arm64-v8a/libonnxruntime4j_jni.so"))

with zipfile.ZipFile(os.path.join(libs, "sherpa.aar")) as z:
    clean_jar(z.read("classes.jar"), os.path.join(ready_jars, "sherpa.jar"))
    open(os.path.join(ready_lib, "libsherpa-onnx-jni.so"), "wb").write(z.read("jni/arm64-v8a/libsherpa-onnx-jni.so"))

with zipfile.ZipFile(os.path.join(libs, "ort_genai.aar")) as z:
    clean_jar(z.read("classes.jar"), os.path.join(ready_jars, "ort_genai.jar"))
    open(os.path.join(ready_lib, "libonnxruntime-genai.so"), "wb").write(z.read("jni/arm64-v8a/libonnxruntime-genai.so"))
    open(os.path.join(ready_lib, "libonnxruntime-genai-jni.so"), "wb").write(z.read("jni/arm64-v8a/libonnxruntime-genai-jni.so"))

clean_jar(open(os.path.join(libs, "kotlin-stdlib.jar"), "rb").read(), os.path.join(ready_jars, "kotlin-stdlib-clean.jar"))
print("Prepared all 5 arm64-v8a .so engines and 4 clean Java 8 JARs!")
`;

execFileSync('python3', ['-c', pyScript], { stdio: 'inherit' });
