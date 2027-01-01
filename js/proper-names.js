/**
 * 专名音译（手册 14.20）：按英语读音映射到苏哈维字母表。
 * 苏哈维语无 q / r / w / y，拼写不等于读音，所以先做读音归并再映射。
 * 供 lexicon.js（网页引擎）与 tools/lexicalize.js（IR 管线）共用。
 */
(function (global) {
    'use strict';

    function transliterateProper(word) {
        if (!word) return word;
        const src = String(word);
        // 编号/型号（DR114、A320、B747）：保留原样，数字不参与音译
        if (/\d/.test(src)) return src;
        // 专名组：逐词执行 0–7 步，词间空格原样保留，不做跨词合并
        if (/\s/.test(src)) return src.trim().split(/\s+/).map(transliterateProper).join(' ');
        let s = src.toLowerCase();

        // 0. 源文本的 j 先转（后续长音规则会生成新的 j，不能被这里吃掉）
        s = s.replace(/j/g, '\u017e');

        // 1. 二合字母最先（否则 h 会被当静音删掉，ch/sh/th 失效）
        s = s.replace(/^ch(?=r)/, 'k');                 // Chris / Christ → Kris
        s = s.replace(/tch/g, '\u010d');
        s = s.replace(/ch/g, '\u010d');
        s = s.replace(/sh/g, '\u0161');
        s = s.replace(/zh/g, '\u017e');
        s = s.replace(/ph/g, 'f');
        s = s.replace(/th/g, 't');
        s = s.replace(/ck/g, 'k');
        s = s.replace(/qu/g, 'kv');
        s = s.replace(/igh/g, 'aj');                    // Knight → Najt
        s = s.replace(/dge/g, '\u017e');

        // 2. 开音节长元音（此时词尾 e 仍在）
        s = s.replace(/a(?=[\u017e\u010d\u0161kgtcdvzs][a-z]?e$)/, 'ej');
        s = s.replace(/i(?=[\u017e\u010d\u0161kgtcdvzs][a-z]?e$)/, 'aj');

        // 3. 软音 g / c：ge / ce 里的 e 是拼写标记，与 g/c 一同归并
        s = s.replace(/ge/g, '\u017e');
        s = s.replace(/g(?=[iy])/g, '\u017e');
        s = s.replace(/ce/g, 's');
        s = s.replace(/c(?=[iy])/g, 's');

        // 4. 词尾静音 e（字符类含苏哈维字母）
        s = s.replace(/([a-z\u00e4\u00f6\u00fc\u00eb\u010d\u0161\u017e\u017c\u015b\u0107\u0163])e$/, '$1');

        // 5. 静音辅音
        s = s.replace(/gh/g, '');
        s = s.replace(/^kn/, 'n');
        s = s.replace(/^wr/, '\u017c');
        s = s.replace(/mb$/, 'm');
        s = s.replace(/h(?=[^aeiou]|$)/g, '');

        // 6. 单字母映射（j 已在步骤 0 处理）
        s = s.replace(/x/g, 'ks')
            .replace(/q/g, 'kv')
            .replace(/w/g, 'v')
            .replace(/y/g, 'i')
            .replace(/r/g, '\u017c')
            .replace(/c/g, 'k');

        // 7. 双写简化
        s = s.replace(/([a-z\u00e4\u00f6\u00fc\u00eb\u010d\u0161\u017e\u017c])\1+/g, '$1');

        // 8. 只保留苏哈维字母
        s = s.replace(/[^a-z\u00e4\u00f6\u00fc\u00eb\u010d\u0161\u017e\u017c\u015b\u0107\u0163]/g, '');
        if (!s) return src;
        return /^[A-Z]/.test(src) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    }

    global.transliterateProper = transliterateProper;
    if (typeof module !== 'undefined' && module.exports) module.exports = { transliterateProper };
})(typeof window !== 'undefined' ? window : globalThis);
