(function (NS) {
    'use strict';

    // 第三方库：Apache ECharts（按需加载，不阻塞翻译器首屏）
    const ECHARTS_SOURCES = [
        'https://unpkg.com/echarts@5.5.1/dist/echarts.min.js',
        'https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js'
    ];

    // 多个语系并列显示。克罗瓦尔语属于独立的克罗瓦尔语系。
    const FAMILIES = [
        {
            id: 'linetavic',
            title: '列纳塔维-青江语系',
            subtitle: 'Linetavic-Kijocengic Family',
            layout: { left: '24%', right: '30%' },
            root: {
                name: '列纳塔维-青江语系',
                children: [
                    {
                        name: '列纳塔维语支',
                        children: [
                            { name: '列纳塔维语', lang: 'linetavalian', status: 'active' },
                            { name: '杜马语', status: 'extinct' }
                        ]
                    },
                    {
                        name: '青江语支',
                        children: [
                            { name: '苏哈维语', lang: 'suhavian', status: 'active' },
                            { name: '普合约马语', lang: 'poxjomatese', status: 'active' },
                            { name: '阿纳卡务齐语', lang: 'anakavucian', status: 'endangered' }
                        ]
                    },
                    {
                        name: '天荣语支',
                        children: [
                            { name: '天荣语', lang: 'tinving', status: 'active' }
                        ]
                    }
                ]
            }
        },
        {
            id: 'krovalic',
            title: '克罗瓦尔语系',
            subtitle: 'Krovalic Family',
            layout: { left: '28%', right: '32%' },
            root: {
                name: '克罗瓦尔语系',
                children: [
                    {
                        name: '克罗瓦尔语支',
                        children: [
                            { name: '克罗瓦尔语', lang: 'krovalian', status: 'active' },
                            { name: '桑克巴富尔语', status: 'extinct' }
                        ]
                    },
                    {
                        name: '布克世塔-维斯克拉语支',
                        children: [
                            { name: '布克世塔语', lang: 'bukshta', status: 'active' },
                            { name: '维斯克拉语', lang: 'viskran', status: 'active' }
                        ]
                    },
                ]
            }
        }
    ];

    const STATUS = {
        active: { key: 'active', text: 'Active' },
        endangered: { key: 'endang', text: 'Endangered' },
        extinct: { key: 'dead', text: 'Extinct' }
    };

    let echartsPromise = null;

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = resolve;
            script.onerror = () => reject(new Error('Failed to load ' + src));
            document.head.appendChild(script);
        });
    }

    function ensureECharts() {
        if (window.echarts) return Promise.resolve(window.echarts);
        if (echartsPromise) return echartsPromise;

        echartsPromise = (async function () {
            for (const src of ECHARTS_SOURCES) {
                try {
                    await loadScript(src);
                    if (window.echarts) return window.echarts;
                } catch (e) { /* 换下一个 CDN */ }
            }
            throw new Error('ECharts unavailable');
        })();

        return echartsPromise;
    }

    function nodeColor(node, depth) {
        if (depth === 0) return '#4f46e5';
        if (node.children) return '#818cf8';
        if (node.status === 'extinct') return '#9ca3af';
        if (node.status === 'endangered') return '#f59e0b';
        return '#10b981';
    }

    function buildNode(node, depth) {
        const isBranch = Array.isArray(node.children) && node.children.length > 0;
        const color = nodeColor(node, depth);
        const isRoot = depth === 0;

        return {
            name: node.name,
            lang: node.lang || '',
            status: node.status || '',
            depth: depth,
            symbolSize: isRoot ? 16 : isBranch ? 12 : 10,
            itemStyle: {
                color: color,
                borderColor: '#fff',
                borderWidth: 2,
                shadowBlur: 8,
                shadowColor: 'rgba(79,70,229,0.16)'
            },
            label: {
                color: isRoot ? '#312e81' : isBranch ? '#374151' : node.status === 'extinct' ? '#9ca3af' : '#111827',
                fontWeight: isRoot ? 700 : isBranch ? 600 : 500,
                fontSize: isRoot ? 14 : 13,
                textDecoration: node.status === 'extinct' ? 'line-through' : 'none'
            },
            children: isBranch ? node.children.map(child => buildNode(child, depth + 1)) : undefined
        };
    }

    function buildOption(family) {
        const layout = family.layout || { left: '24%', right: '30%' };
        return {
            tooltip: {
                trigger: 'item',
                triggerOn: 'mousemove',
                appendToBody: true,
                backgroundColor: 'rgba(17,24,39,0.92)',
                borderWidth: 0,
                padding: [8, 12],
                textStyle: { color: '#fff', fontSize: 12 },
                formatter: function (params) {
                    const data = params.data || {};
                    if (!data.name) return '';
                    const status = data.status ? STATUS[data.status] : null;
                    let html = '<div style="font-weight:600">' + data.name + '</div>';
                    if (status) html += '<div style="margin-top:3px;opacity:.85">' + status.text + '</div>';
                    if (data.lang) {
                        html += '<div style="margin-top:4px;opacity:.65;font-size:11px">点击切换为该语言</div>';
                    } else if (data.children && data.children.length) {
                        html += '<div style="margin-top:4px;opacity:.65;font-size:11px">点击展开 / 收起</div>';
                    }
                    return html;
                }
            },
            series: [{
                type: 'tree',
                data: [buildNode(family.root, 0)],
                top: '9%',
                left: layout.left,
                bottom: '9%',
                right: layout.right,
                orient: 'LR',
                symbol: 'circle',
                edgeShape: 'curve',
                initialTreeDepth: 3,
                expandAndCollapse: true,
                roam: false,
                animationDuration: 450,
                animationDurationUpdate: 650,
                lineStyle: {
                    color: '#c7d2fe',
                    width: 2,
                    curveness: 0.5
                },
                label: {
                    position: 'left',
                    align: 'right',
                    verticalAlign: 'middle',
                    distance: 10,
                    textBorderColor: 'rgba(255,255,255,0.95)',
                    textBorderWidth: 2,
                    formatter: function (params) {
                        const data = params.data || {};
                        const status = data.status ? STATUS[data.status] : null;
                        return status
                            ? data.name + '  {' + status.key + '|' + status.text + '}'
                            : data.name;
                    },
                    rich: {
                        active: {
                            color: '#047857', backgroundColor: '#d1fae5', borderRadius: 8,
                            padding: [2, 6], fontSize: 10, fontWeight: 700
                        },
                        endang: {
                            color: '#b45309', backgroundColor: '#fef3c7', borderRadius: 8,
                            padding: [2, 6], fontSize: 10, fontWeight: 700
                        },
                        dead: {
                            color: '#6b7280', backgroundColor: '#f3f4f6', borderRadius: 8,
                            padding: [2, 6], fontSize: 10, fontWeight: 700
                        }
                    }
                },
                leaves: {
                    label: { position: 'right', align: 'left' }
                },
                emphasis: {
                    focus: 'descendant',
                    lineStyle: { width: 3, color: '#818cf8' }
                }
            }]
        };
    }

    /**
     * 在容器里并列渲染多个语系树。
     * @param {HTMLElement} container
     * @param {(langKey: string, data: object) => void} onSelect
     * @returns {Promise<{charts: object[], resize: Function, dispose: Function}|null>}
     */
    NS.initFamilyTrees = function (container, onSelect) {
        if (!container) return Promise.resolve(null);

        container.innerHTML = '<div class="tree-loading">正在加载语系树…</div>';

        return ensureECharts().then(function (echarts) {
            container.innerHTML = '';
            const charts = [];

            FAMILIES.forEach(function (family) {
                const card = document.createElement('section');
                card.className = 'tree-family';

                const header = document.createElement('div');
                header.className = 'tree-family-header';
                const title = document.createElement('h3');
                title.textContent = family.title;
                const subtitle = document.createElement('span');
                subtitle.textContent = family.subtitle;
                header.appendChild(title);
                header.appendChild(subtitle);

                const chartEl = document.createElement('div');
                chartEl.className = 'tree-chart';
                chartEl.setAttribute('role', 'img');
                chartEl.setAttribute('aria-label', family.title + ' 语系树');

                card.appendChild(header);
                card.appendChild(chartEl);
                container.appendChild(card);

                let chart;
                try {
                    chart = echarts.init(chartEl, null, { renderer: 'svg' });
                } catch (e) {
                    chart = echarts.init(chartEl);
                }

                chart.setOption(buildOption(family));

                chart.on('click', function (params) {
                    const data = params.data || {};
                    if (data.lang && typeof onSelect === 'function') onSelect(data.lang, data);
                });

                charts.push(chart);
            });

            const onResize = function () {
                charts.forEach(function (chart) { chart.resize(); });
            };
            window.addEventListener('resize', onResize);
            // 卡片刚插入 DOM，等一帧后再校准尺寸，避免 ECharts 初始化时宽度为 0。
            if (window.requestAnimationFrame) {
                window.requestAnimationFrame(onResize);
            }

            return {
                charts: charts,
                resize: onResize,
                dispose: function () {
                    window.removeEventListener('resize', onResize);
                    charts.forEach(function (chart) { chart.dispose(); });
                }
            };
        }).catch(function (err) {
            if (window.console && console.warn) console.warn('[family-tree]', err);
            container.innerHTML =
                '<div class="tree-error">语系树组件加载失败。<br>请检查网络后刷新页面重试。</div>';
            return null;
        });
    };
})(window.Conlang = window.Conlang || {});
