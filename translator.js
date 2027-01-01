
// batch_node.js

const fs = require('fs');
const path = require('path');

// =====================================================
// 1. Fake browser environment
// =====================================================

global.window = global;

global.document = {
    getElementById: () => ({
        addEventListener: () => {},
        classList: {
            add: () => {},
            remove: () => {}
        },
        style: {}
    }),
    addEventListener: () => {}
};

global.nlp = require('compromise');

// =====================================================
// 2. Load Suhavian engine
// =====================================================

require('./js/core/utils.js');
require('./js/core/translate.js');
require('./js/core/english-nlp.js');
require('./js/languages/suhavian.js');
require('./js/state.js');
require('./js/phonology.js');
require('./js/proper-names.js');
require('./js/grammar-tree.js');
require('./js/dependency-translation.js');
require('./js/lexicon.js');
require('./js/translation-data.js');
require('./js/local-dependencies.js');
require('./js/sentence-engine.js');

const NS = global.Conlang;

NS.state.currentLang = 'suhavian';

const engine = NS.getSentenceEngine('suhavian');

// =====================================================
// 3. Configuration
// =====================================================

const INPUT_FILE =
    'D:\\Desktop\\suhavian ai\\eng_sentences.tsv';

const OUTPUT_DIR =
    'D:\\Desktop\\suhavian ai\\suhavian_data';

// 建议先使用较低并发，确认引擎线程安全后再提高
const CONCURRENCY = 8;

// 最多重试次数（不包括第一次请求）
const MAX_RETRIES = 5;

// 重试等待时间
const RETRY_CONFIG = {
    normal: 1500,
    network: 3000,
    rateLimit: 15000,

    maxNormal: 30000,
    maxNetwork: 60000,
    maxRateLimit: 180000
};

const RANDOM_SEED = 3407;

const SPLIT_RATIO = {
    train: 0.90,
    validation: 0.05,
    test: 0.05
};

// =====================================================
// 4. Reproducible random shuffle
// =====================================================

function seededRandom(seed) {
    let state = seed >>> 0;

    return function () {
        state += 0x6D2B79F5;

        let t = state;

        t = Math.imul(
            t ^ (t >>> 15),
            t | 1
        );

        t ^= t + Math.imul(
            t ^ (t >>> 7),
            t | 61
        );

        return (
            (t ^ (t >>> 14)) >>> 0
        ) / 4294967296;
    };
}

function shuffle(array, seed) {
    const result = [...array];
    const random = seededRandom(seed);

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));

        [result[i], result[j]] =
            [result[j], result[i]];
    }

    return result;
}

// =====================================================
// 5. TSV reader
// =====================================================

function readEnglishTSV(filePath) {
    const content = fs.readFileSync(
        filePath,
        'utf8'
    ).replace(/^\uFEFF/, '');

    const lines = content.split(/\r?\n/);

    const sentences = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (!line.trim()) continue;

        const columns = line.split('\t');

        let text = '';

        // Supports:
        // sentence_id    eng    sentence_text
        // sentence_id    sentence_text
        // sentence_text

        if (columns.length >= 3) {
            text = columns[2];
        } else if (columns.length === 2) {
            text = columns[1];
        } else {
            text = columns[0];
        }

        text = text
            .normalize('NFC')
            .trim();

        // Skip common header rows
        if (
            i === 0 &&
            /^(id|sentence_id)$/i.test(columns[0].trim())
        ) {
            continue;
        }

        if (!text) continue;

        sentences.push(text);
    }

    return [...new Set(sentences)];
}

// =====================================================
// 6. Dataset splitting
// =====================================================

function splitSentences(sentences) {
    const shuffled = shuffle(
        sentences,
        RANDOM_SEED
    );

    const total = shuffled.length;

    const trainEnd = Math.floor(
        total * SPLIT_RATIO.train
    );

    const validationEnd = trainEnd + Math.floor(
        total * SPLIT_RATIO.validation
    );

    return {
        train: shuffled.slice(0, trainEnd),

        validation: shuffled.slice(
            trainEnd,
            validationEnd
        ),

        test: shuffled.slice(validationEnd)
    };
}

// =====================================================
// 7. Progress display
// =====================================================

function drawProgressBar(
    processed,
    total,
    success,
    failed,
    retries,
    speed,
    split
) {
    const width = 30;

    const ratio = total
        ? processed / total
        : 1;

    const filled = Math.floor(width * ratio);

    const empty = width - filled;

    const bar =
        '█'.repeat(filled) +
        '░'.repeat(empty);

    const percent = (
        ratio * 100
    ).toFixed(1);

    return (
        `\r[${split}] ` +
        `\x1b[32m[${bar}]\x1b[0m ` +
        `${percent}% | ` +
        `${processed}/${total} | ` +
        `速度: ${speed.toFixed(1)} 句/秒 | ` +
        `成功: ${success} | ` +
        `失败: ${failed} | ` +
        `重试: ${retries}`
    );
}

// =====================================================
// 8. Translation quality check
// =====================================================

function validateTranslation(english, conlang) {
    if (!conlang || typeof conlang !== 'string') {
        return 'empty';
    }

    const text = conlang
        .normalize('NFC')
        .trim();

    if (text.length < 2) {
        return 'too_short';
    }

    if (
        text.includes('[') ||
        text.includes(']')
    ) {
        return 'unresolved_word';
    }

    if (
        text.length / Math.max(english.length, 1) > 3.5 ||
        text.length / Math.max(english.length, 1) < 0.4
    ) {
        return 'length_anomaly';
    }

    return null;
}

// =====================================================
// 8.5. Retry mechanism
// =====================================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function classifyError(err) {
    const message = String(err?.message || err || '');
    const code = String(err?.code || '').toUpperCase();

    const statusCode =
        err?.statusCode ||
        err?.response?.statusCode ||
        err?.response?.status;

    // Rate limiting
    if (
        statusCode === 429 ||
        /429|too many requests|rate limit/i.test(message)
    ) {
        return 'rate_limit';
    }

    // Network errors
    if (
        code === 'BAD_NETWORK' ||
        /ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|network|socket hang up/i.test(message)
    ) {
        return 'network';
    }

    return 'normal';
}

function getRetryDelay(err, attempt) {
    const type = classifyError(err);

    let base;
    let maximum;

    switch (type) {
        case 'rate_limit':
            base = RETRY_CONFIG.rateLimit;
            maximum = RETRY_CONFIG.maxRateLimit;
            break;

        case 'network':
            base = RETRY_CONFIG.network;
            maximum = RETRY_CONFIG.maxNetwork;
            break;

        default:
            base = RETRY_CONFIG.normal;
            maximum = RETRY_CONFIG.maxNormal;
    }

    const exponentialDelay = Math.min(
        base * Math.pow(2, attempt),
        maximum
    );

    const jitter = Math.random() * 2000;

    return exponentialDelay + jitter;
}

// Translate one sentence with retry
async function translateWithRetry(english, onRetry) {
    let lastError;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const result = await engine.translateWithGrammarTree(english, {
                workerUrl: process.env.SUH_WORKER_URL
            });

            const conlang = (
                result?.text || ''
            ).normalize('NFC').trim();

            const validationError = validateTranslation(
                english,
                conlang
            );

            if (validationError) {
                const error = new Error(
                    `Translation validation failed: ${validationError}`
                );

                error.validationReason = validationError;

                throw error;
            }

            return {
                conlang,
                attempts: attempt + 1
            };

        } catch (err) {
            lastError = err;

            if (err.status === 429 || err.status === 402 || err.code === "MODEL_CONFIGURATION" || attempt >= MAX_RETRIES) {
                lastError.attempts = attempt + 1;
                throw lastError;
            }

            const delay = getRetryDelay(err, attempt);

            if (onRetry) {
                onRetry();
            }

            console.warn(
                `\n[Retry ${attempt + 1}/${MAX_RETRIES}] ` +
                `"${english.slice(0, 60)}" | ` +
                `${classifyError(err)} | ` +
                `Waiting ${(delay / 1000).toFixed(1)}s`
            );

            await sleep(delay);
        }
    }

    throw lastError;
}

// =====================================================
// 9. Translate one dataset split
// =====================================================

async function translateSplit(splitName, sentences) {
    console.log(
        `\nStarting ${splitName}: ${sentences.length} sentences`
    );

    const results = [];
    const failedRecords = [];

    let currentIndex = 0;
    let processed = 0;
    let success = 0;
    let failed = 0;
    let retries = 0;

    const failureReasons = {};

    const startTime = Date.now();

    async function worker() {
        while (true) {
            const index = currentIndex++;

            if (index >= sentences.length) {
                break;
            }

            const english = sentences[index];

            try {
                const result = await translateWithRetry(
                    english,
                    () => {
                        retries++;
                    }
                );

                results.push({
                    english,
                    conlang: result.conlang
                });

                success++;

            } catch (err) {
                failed++;

                const reason =
                    err.validationReason ||
                    classifyError(err);

                failureReasons[reason] =
                    (failureReasons[reason] || 0) + 1;

                failedRecords.push({
                    english,
                    error: err.message,
                    reason,
                    attempts: err.attempts || MAX_RETRIES + 1
                });
            }

            processed++;

            if (
                processed % 10 === 0 ||
                processed === sentences.length
            ) {
                const elapsed =
                    (Date.now() - startTime) / 1000;

                process.stdout.write(
                    drawProgressBar(
                        processed,
                        sentences.length,
                        success,
                        failed,
                        retries,
                        processed / Math.max(elapsed, 0.001),
                        splitName
                    )
                );
            }
        }
    }

    const workerCount = Math.min(
        CONCURRENCY,
        sentences.length
    );

    await Promise.all(
        Array.from(
            { length: workerCount },
            () => worker()
        )
    );

    console.log('\n');

    return {
        results,
        failedRecords,
        processed,
        success,
        failed,
        retries,
        failureReasons,
        elapsedSeconds: (
            (Date.now() - startTime) / 1000
        )
    };
}

// =====================================================
// 10. Save JSONL files
// =====================================================

function saveJSONL(filePath, records) {
    const content = records
        .map(record => JSON.stringify(record))
        .join('\n');

    fs.writeFileSync(
        filePath,
        content + (records.length ? '\n' : ''),
        'utf8'
    );
}

// =====================================================
// 11. Generate bidirectional datasets
// =====================================================

function generateDirectionalData(pairs) {
    const enToSu = [];
    const suToEn = [];

    for (const pair of pairs) {
        enToSu.push({
            instruction:
                'Translate the following English sentence into Suhavian.',
            input: pair.english,
            output: pair.conlang
        });

        suToEn.push({
            instruction:
                'Translate the following Suhavian sentence into English.',
            input: pair.conlang,
            output: pair.english
        });
    }

    return {
        enToSu,
        suToEn
    };
}

// =====================================================
// 12. Main
// =====================================================

async function main() {
    if (!process.env.SUH_WORKER_URL?.trim()) {
        throw new Error('Set SUH_WORKER_URL to the deployed Cloudflare Worker URL.');
    }
    if (!fs.existsSync(INPUT_FILE)) {
        throw new Error(
            `Input file not found: ${INPUT_FILE}`
        );
    }

    fs.mkdirSync(
        OUTPUT_DIR,
        { recursive: true }
    );

    console.log('Reading English TSV...');

    const allSentences = readEnglishTSV(
        INPUT_FILE
    );

    console.log(
        `Loaded ${allSentences.length} unique English sentences.`
    );

    if (allSentences.length === 0) {
        throw new Error(
            'No English sentences found. Check TSV columns.'
        );
    }

    // Split BEFORE translation
    const splits = splitSentences(
        allSentences
    );

    console.log('\nDataset split:');

    console.log('Train:', splits.train.length);
    console.log('Validation:', splits.validation.length);
    console.log('Test:', splits.test.length);

    const report = {
        inputFile: INPUT_FILE,
        randomSeed: RANDOM_SEED,
        splitRatio: SPLIT_RATIO,
        concurrency: CONCURRENCY,
        maxRetries: MAX_RETRIES,
        sourceSentences: allSentences.length,
        splits: {}
    };

    // Process each split independently
    for (const splitName of [
        'train',
        'validation',
        'test'
    ]) {
        const result = await translateSplit(
            splitName,
            splits[splitName]
        );

        const directional =
            generateDirectionalData(result.results);

        // Save EN -> SU
        saveJSONL(
            path.join(
                OUTPUT_DIR,
                `${splitName}_en_to_suhavian.jsonl`
            ),
            directional.enToSu
        );

        // Save SU -> EN
        saveJSONL(
            path.join(
                OUTPUT_DIR,
                `${splitName}_suhavian_to_en.jsonl`
            ),
            directional.suToEn
        );

        // Save failed sentences separately
        saveJSONL(
            path.join(
                OUTPUT_DIR,
                `${splitName}_failed.jsonl`
            ),
            result.failedRecords
        );

        report.splits[splitName] = {
            sourceSentences: result.processed,
            successfulPairs: result.success,
            failed: result.failed,
            retries: result.retries,
            elapsedSeconds: Number(
                result.elapsedSeconds.toFixed(2)
            ),
            enToSuhavian: directional.enToSu.length,
            suhavianToEn: directional.suToEn.length,
            failureReasons: result.failureReasons
        };

        console.log(
            `${splitName}: ${result.success} successful pairs, ` +
            `${result.failed} failed, ` +
            `${result.retries} retries`
        );
    }

    // Save report
    fs.writeFileSync(
        path.join(
            OUTPUT_DIR,
            'translation_report.json'
        ),
        JSON.stringify(report, null, 2),
        'utf8'
    );

    console.log('\n===================================');
    console.log('Suhavian dataset generation complete!');
    console.log('Output:', OUTPUT_DIR);
    console.log('===================================');

    let totalSuccess = 0;
    let totalFailed = 0;
    let totalRetries = 0;

    for (const split of Object.values(report.splits)) {
        totalSuccess += split.successfulPairs;
        totalFailed += split.failed;
        totalRetries += split.retries;
    }

    console.log('\nFinal statistics:');
    console.log('Successful pairs:', totalSuccess);
    console.log('Failed sentences:', totalFailed);
    console.log('Total retries:', totalRetries);
}

main().catch(error => {
    console.error('\nFatal error:', error);
    process.exitCode = 1;
});
