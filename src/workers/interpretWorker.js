// Runs the sentence-embedding model off the main thread so the quiz never freezes.
// The student's text comes in here and only here, and is never sent anywhere: the
// only network use is downloading the model files, which the browser then caches.
import { env, pipeline } from "@huggingface/transformers";
import { VOCABULARY, VOCABULARY_VERSION } from "../data/interpretVocabulary";

const MODEL = "Xenova/all-MiniLM-L6-v2";
const VOCABULARY_CACHE = "pathway-vocabulary";

env.allowLocalModels = false;

let extractor = null;
let vocabulary = null; // { vectors: Float32Array, size: embedding length }

async function embed(texts) {
  const output = await extractor(texts, { pooling: "mean", normalize: true });
  return { vectors: output.data, size: output.dims[1] };
}

// The vocabulary only needs embedding once. After that it comes from the Cache API.
async function loadVocabulary() {
  const key = `/vocabulary-v${VOCABULARY_VERSION}-${VOCABULARY.length}`;
  let cache = null;
  try {
    cache = await caches.open(VOCABULARY_CACHE);
    const hit = await cache.match(key);
    if (hit) {
      const vectors = new Float32Array(await hit.arrayBuffer());
      return { vectors, size: vectors.length / VOCABULARY.length };
    }
  } catch {
    cache = null; // no Cache API here; compute it for this visit
  }

  const computed = await embed(VOCABULARY.map((v) => v.about));
  const vectors = Float32Array.from(computed.vectors);
  await cache?.put(key, new Response(vectors.buffer.slice(0))).catch(() => {});
  return { vectors, size: computed.size };
}

const ready = (async () => {
  extractor = await pipeline("feature-extraction", MODEL, { dtype: "q8" });
  vocabulary = await loadVocabulary();
})();

ready.then(
  () => self.postMessage({ type: "ready" }),
  () => self.postMessage({ type: "failed" })
);

// Cosine similarity of every fragment against every vocabulary entry. The vectors
// are normalized, so that's a plain dot product.
function scoreAgainstVocabulary(fragmentVectors, count) {
  const { vectors, size } = vocabulary;
  const entries = VOCABULARY.length;
  const scores = new Float32Array(count * entries);
  for (let f = 0; f < count; f++) {
    for (let e = 0; e < entries; e++) {
      let dot = 0;
      for (let d = 0; d < size; d++) dot += fragmentVectors[f * size + d] * vectors[e * size + d];
      scores[f * entries + e] = dot;
    }
  }
  return scores;
}

self.onmessage = async ({ data }) => {
  if (data.type !== "score") return;
  try {
    await ready;
    const { vectors } = await embed(data.fragments);
    const scores = scoreAgainstVocabulary(vectors, data.fragments.length);
    self.postMessage({ type: "scores", id: data.id, scores }, [scores.buffer]);
  } catch {
    self.postMessage({ type: "scores", id: data.id, scores: null });
  }
};
