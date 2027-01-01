globalThis.GrammarTree = (() => {
"use strict";
function tokenize(sentence) {
  const pattern =
    /(?=[\p{L}\p{N}]*\p{L})(?=[\p{L}\p{N}]*\p{N})[\p{L}\p{N}]+|\p{L}+(?=n['’]t)|n['’]t|['’](?:s|re|ve|ll|d|m)\b|\p{L}+|\p{N}+(?:[.,]\p{N}+)*|[^\s]/giu;

  return sentence.match(pattern) || [];
}


// --------------------------------------------------
// PARSING PROMPT
// --------------------------------------------------

function makePrompt(words) {

  return `You are an expert English syntactic parser.

Analyze the supplied sentence using Universal Dependencies (UD) dependency relations.

This is grammatical analysis, NOT translation.

STRICT RULES:

1. Use every supplied token exactly once.
2. Do not add, remove, split, merge, or rewrite tokens.
3. Preserve every token's supplied ID and spelling.
4. Use Penn Treebank POS tags.
5. Use Universal Dependencies dependency relations.
6. Every token must have exactly one head.
7. Exactly one token must have head 0 and relation "root".
8. Every other token must ultimately connect to that root.
9. The root may appear anywhere in the sentence.
10. Dependents may appear before or after their heads.
11. Do not assume that the first or last token is the root.
12. Do not use indentation to represent the tree.

ANNOTATION GUIDANCE:

- Use current UD labels. Use obj, iobj, nsubj:pass, aux:pass, nmod:poss, acl:relcl, compound, nummod, compound:prt and fixed instead of legacy tags such as dobj, dative, nsubjpass, auxpass, poss, rcmod, nn, num, prt and mwe.
- Attach interjections such as "Hello" to the clause with discourse, never intj.
- Use the UD case construction for prepositional phrases. Attach the preposition to its noun as case, and attach the noun to the phrase's governor as obl or nmod.
- Titles and noun phrases may have a noun as their root. Title capitalization alone does not make a common word a proper noun. For "Value and the Cultural Revolution", tag "Value" and "Revolution" as NN and "Cultural" as JJ.
- A relative clause modifies its noun using acl:relcl.
- A relative pronoun is attached to its grammatical role inside the relative clause.
- In "The man who slept left", "left" is the root and "slept" is acl:relcl of "man".
- In an adjectival complement such as "He knew that I was happy", "happy" is the head of the complement clause, with ccomp to "knew".
- In that construction, "that" is mark, "I" is nsubj, and "was" is cop of "happy".
- Distinguish auxiliary verbs from lexical verbs.
- Use nsubj:pass and aux:pass where appropriate for passive constructions.
- Use punct for punctuation.
- Analyze grammatical structure rather than simply attaching words to nearby tokens.

OUTPUT FORMAT:

Return only valid JSON.
Do not use Markdown code fences.
Do not include explanations.

Required format:

{
  "tokens": [
    {
      "id": 1,
      "word": "The",
      "pos": "DT",
      "head": 2,
      "deprel": "det"
    }
  ]
}

The head field must contain the ID of the head token, or 0 for the root.

TOKENS TO ANALYZE:

${words.map((word, i) => `${i + 1}. ${word}`).join("\n")}
`;
}


// --------------------------------------------------
// CLOUDFLARE WORKER CLIENT
// --------------------------------------------------

async function requestWorker(path, body, workerUrl = globalThis.SUHAVIAN_WORKER_URL) {
  if (!workerUrl) throw new Error("尚未配置 Cloudflare Worker 地址。");

  let response;
  try {
    response = await fetch(workerUrl.replace(/\/+$/, "") + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000)
    });
  } catch (error) {
    if (error.name === "TimeoutError") throw new Error("Cloudflare Worker 响应超时。");
    throw new Error("无法连接 Cloudflare Worker。请检查 Worker 地址、网络和允许访问的网站。");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const fallback = response.status === 429 || response.status === 402
      ? "在线模型的免费额度已用完或请求过于频繁。"
      : 'Cloudflare Worker 请求失败（HTTP ' + response.status + '）。';
    const error = new Error(data?.error || fallback);
    error.status = response.status;
    error.code = data?.code || "WORKER_REQUEST";
    throw error;
  }
  return data;
}

async function parse(sentence, { workerUrl, status = () => {}, allowImplicitThat = false } = {}) {
  const words = tokenize(sentence);
  if (!words.length || words.length > 80) throw new Error("Expected 1-80 tokens.");
  status("Waiting for the online parser…");
  const { tokens } = await requestWorker("/api/grammar", { sentence, allowImplicitThat }, workerUrl);
  return read(JSON.stringify(tokens ?? null), words);
}

async function reasonAboutWord(word, task) {
  const result = await requestWorker("/api/lexical", { word, task });
  return result.text;
}

// --------------------------------------------------
// JSON PARSING AND VALIDATION
// --------------------------------------------------

// An exported tree may come from an English variant with an implicit
// complementizer. Only align an exact one-word omission at a ccomp boundary.
function restoreThat(reply, tokens, words) {
  const index = words.findIndex((word,i) => word !== tokens.find(t=>t?.id===i+1)?.word);
  if (index < 1 || words[index].toLowerCase() !== 'that') return null;
  const shorter = words.slice();
  shorter.splice(index,1);
  const data = read(reply,shorter); // Validate all original IDs and edges first.
  let clause = data[index];
  if (clause?.deprel !== 'nsubj') return null;
  clause = data[clause.head-1];
  if (clause?.deprel === 'cop') clause = data[clause.head-1];
  if (clause?.deprel !== 'ccomp' || clause.head !== index || clause.id <= index ||
      data.some(t=>t.head===clause.id && t.deprel==='mark')) return null;
  const shift = id => id > index ? id+1 : id;
  const aligned = data.map(t=>({...t,id:shift(t.id),head:shift(t.head)}));
  aligned.splice(index,0,{id:index+1,word:words[index],pos:'IN',head:shift(clause.id),deprel:'mark'});
  return read(JSON.stringify(aligned),words);
}

function read(reply, words, { allowImplicitThat = false } = {}) {

  let cleaned = reply
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();

  // Remove optional Markdown fences.
  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  let parsed;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("The model did not return valid JSON.");
  }

  const tokens = Array.isArray(parsed)
    ? parsed
    : parsed?.tokens;

  if (!Array.isArray(tokens)) {
    throw new Error('Expected a JSON array named "tokens".');
  }

  if (tokens.length !== words.length) {
    if (allowImplicitThat && tokens.length+1 === words.length) {
      const aligned = restoreThat(reply,tokens,words);
      if (aligned) return aligned;
    }
    throw new Error(
      `Expected ${words.length} tokens, but received ${tokens.length}.`
    );
  }

  const found = new Map();

  // Check each individual token.
  for (const t of tokens) {
    if (!t || typeof t !== 'object') throw new Error('Invalid dependency token.');

    if (
      !Number.isInteger(t.id) ||
      t.id < 1 ||
      t.id > words.length
    ) {
      throw new Error(`Invalid token ID: ${t.id}`);
    }

    if (found.has(t.id)) {
      throw new Error(`Duplicate token ID: ${t.id}`);
    }

    if (t.word !== words[t.id - 1]) {
      throw new Error(
        `Token ${t.id} was changed. Expected "${words[t.id - 1]}", received "${t.word}".`
      );
    }

    if (
      typeof t.pos !== "string" ||
      !t.pos.trim()
    ) {
      throw new Error(`Missing POS tag for token ${t.id}.`);
    }

    if (
      typeof t.deprel !== "string" ||
      !t.deprel.trim()
    ) {
      throw new Error(
        `Missing dependency relation for token ${t.id}.`
      );
    }

    if (
      !Number.isInteger(t.head) ||
      t.head < 0 ||
      t.head > words.length
    ) {
      throw new Error(`Invalid head index for token ${t.id}.`);
    }

    if (t.head === t.id) {
      throw new Error(
        `Token ${t.id} cannot be its own head.`
      );
    }

    found.set(t.id, {
      id: t.id,
      word: t.word,
      pos: t.pos.trim(),
      head: t.head,
      deprel: t.deprel.trim()
    });
  }

  // Restore original token order.
  const data = words.map((word, i) => {

    const token = found.get(i + 1);

    if (!token) {
      throw new Error(
        `Missing token ${i + 1}: "${word}".`
      );
    }

    return token;
  });


  // Exactly one root.
  const roots = data.filter(t => t.head === 0);

  if (roots.length !== 1) {
    throw new Error(
      `Expected exactly one root, found ${roots.length}.`
    );
  }

  if (roots[0].deprel !== "root") {
    throw new Error(
      'The root token must have relation "root".'
    );
  }

  if (data.some(t => t.head !== 0 && t.deprel === "root")) {
    throw new Error(
      'A non-root token cannot have relation "root".'
    );
  }


  // Check dependency connectivity and cycles.
  const byId = new Map(
    data.map(token => [token.id, token])
  );

  for (const token of data) {

    const visited = new Set();

    let current = token;

    while (current.head !== 0) {

      if (visited.has(current.id)) {
        throw new Error(
          `Dependency cycle detected at token ${current.id}.`
        );
      }

      visited.add(current.id);

      current = byId.get(current.head);

      if (!current) {
        throw new Error(
          "A dependency points to a nonexistent token."
        );
      }
    }
  }

  return data;
}


// --------------------------------------------------
// PARSE WITH VALIDATION FEEDBACK
// --------------------------------------------------

async function parseWithCompletion(sentence, complete, { allowImplicitThat = false } = {}) {
  const words = tokenize(sentence);
  if (!words.length || words.length > 80) throw new Error("Expected 1-80 tokens.");
  const prompt = makePrompt(words);

  const messages = [
    {
      role: "user",
      content: prompt
    }
  ];

  let reply = "";

  let data = null;
  let validationError = null;

  // First attempt: deterministic.
  // Second attempt: feedback based on the validation failure.
  for (let attempt = 0; attempt < 2; attempt++) {

    if (attempt === 1) {

      messages.push(
        {
          role: "assistant",
          content: reply
        },
        {
          role: "user",
          content:
            `Your previous response failed validation:\n` +
            `${validationError.message}\n\n` +
            `Please correct the dependency tree. ` +
            `Return the complete JSON again, following the original instructions.`
        }
      );
    }

    reply = await complete(messages, attempt === 0 ? 0 : 0.2);

    try {

      data = read(reply, words, {allowImplicitThat});

      break;

    } catch (error) {

      validationError = error;

      if (attempt === 1) {
        throw error;
      }
    }
  }

  if (!data) {
    throw validationError ||
      new Error("Could not create a valid dependency tree.");
  }

  return data;
}

return { tokenize, read, parse, parseWithCompletion, reasonAboutWord };
})();
