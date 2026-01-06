/**
 * Wafer Map Alignment Calculator
 * 晶圆Map对齐计算器 - 核心算法与交互逻辑
 * 
 * 用于计算测试机(Tester)和探针台(Prober)之间的坐标变换参数
 */

// ============================================
// 全局状态管理
// ============================================
const state = {
    coordinatePairs: [],
    transformParams: null,
    pairIdCounter: 0
};

// ============================================
// DOM 元素引用
// ============================================
const elements = {
    coordinatePairs: null,
    addPairBtn: null,
    clearAllBtn: null,
    calculateBtn: null,
    resultContent: null,
    visualizationSection: null,
    mapCanvas: null,
    quickTestX: null,
    quickTestY: null,
    quickResultX: null,
    quickResultY: null,
    quickTestCard: null,
    toastContainer: null
};

// ============================================
// 初始化
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    bindEventListeners();
    initializeDefaultPairs();
});

function initializeElements() {
    elements.coordinatePairs = document.getElementById('coordinatePairs');
    elements.addPairBtn = document.getElementById('addPairBtn');
    elements.clearAllBtn = document.getElementById('clearAllBtn');
    elements.calculateBtn = document.getElementById('calculateBtn');
    elements.resultContent = document.getElementById('resultContent');
    elements.visualizationSection = document.getElementById('visualizationSection');
    elements.mapCanvas = document.getElementById('mapCanvas');
    elements.quickTestX = document.getElementById('quickTestX');
    elements.quickTestY = document.getElementById('quickTestY');
    elements.quickResultX = document.getElementById('quickResultX');
    elements.quickResultY = document.getElementById('quickResultY');
    elements.quickTestCard = document.querySelector('.quick-test-card');
    elements.toastContainer = document.getElementById('toastContainer');
}

function bindEventListeners() {
    elements.addPairBtn.addEventListener('click', addCoordinatePair);
    elements.clearAllBtn.addEventListener('click', clearAllPairs);
    elements.calculateBtn.addEventListener('click', calculateTransformation);
    
    // 快速测试输入监听
    elements.quickTestX.addEventListener('input', performQuickTest);
    elements.quickTestY.addEventListener('input', performQuickTest);
}

function initializeDefaultPairs() {
    // 添加两个默认的空坐标对
    addCoordinatePair();
    addCoordinatePair();
}

// ============================================
// 坐标对管理
// ============================================
function addCoordinatePair() {
    const pairId = ++state.pairIdCounter;
    const pairCount = state.coordinatePairs.length + 1;
    
    const pairData = {
        id: pairId,
        prober: { x: '', y: '' },
        tester: { x: '', y: '' }
    };
    
    state.coordinatePairs.push(pairData);
    
    const pairElement = createCoordinatePairElement(pairId, pairCount);
    elements.coordinatePairs.appendChild(pairElement);
    
    // 滚动到新添加的元素
    pairElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function createCoordinatePairElement(pairId, pairNumber) {
    const div = document.createElement('div');
    div.className = 'coord-pair';
    div.id = `pair-${pairId}`;
    div.innerHTML = `
        <div class="coord-pair-header">
            <span class="coord-pair-label">坐标对 <span>#${pairNumber}</span></span>
            <button class="btn-remove" onclick="removeCoordinatePair(${pairId})" title="删除此坐标对">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
        </div>
        <div class="coord-pair-inputs">
            <div class="coord-group">
                <span class="coord-group-label prober">探针台坐标 (Prober)</span>
                <div class="coord-inputs">
                    <div class="coord-input">
                        <label>X</label>
                        <input type="number" 
                               id="prober-x-${pairId}" 
                               placeholder="0"
                               onchange="updatePairData(${pairId}, 'prober', 'x', this.value)">
                    </div>
                    <div class="coord-input">
                        <label>Y</label>
                        <input type="number" 
                               id="prober-y-${pairId}" 
                               placeholder="0"
                               onchange="updatePairData(${pairId}, 'prober', 'y', this.value)">
                    </div>
                </div>
            </div>
            <div class="arrow-separator">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                </svg>
            </div>
            <div class="coord-group">
                <span class="coord-group-label tester">测试机坐标 (Tester)</span>
                <div class="coord-inputs">
                    <div class="coord-input">
                        <label>X</label>
                        <input type="number" 
                               id="tester-x-${pairId}" 
                               placeholder="0"
                               onchange="updatePairData(${pairId}, 'tester', 'x', this.value)">
                    </div>
                    <div class="coord-input">
                        <label>Y</label>
                        <input type="number" 
                               id="tester-y-${pairId}" 
                               placeholder="0"
                               onchange="updatePairData(${pairId}, 'tester', 'y', this.value)">
                    </div>
                </div>
            </div>
        </div>
    `;
    return div;
}

function updatePairData(pairId, device, axis, value) {
    const pair = state.coordinatePairs.find(p => p.id === pairId);
    if (pair) {
        pair[device][axis] = value === '' ? '' : parseFloat(value);
    }
}

function removeCoordinatePair(pairId) {
    const index = state.coordinatePairs.findIndex(p => p.id === pairId);
    if (index !== -1) {
        state.coordinatePairs.splice(index, 1);
        const element = document.getElementById(`pair-${pairId}`);
        if (element) {
            element.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                element.remove();
                updatePairNumbers();
            }, 300);
        }
    }
    
    if (state.coordinatePairs.length < 2) {
        showToast('至少需要保留2对坐标点', 'warning');
    }
}

function updatePairNumbers() {
    const pairs = elements.coordinatePairs.querySelectorAll('.coord-pair');
    pairs.forEach((pair, index) => {
        const label = pair.querySelector('.coord-pair-label span');
        if (label) {
            label.textContent = `#${index + 1}`;
        }
    });
}

function clearAllPairs() {
    state.coordinatePairs = [];
    elements.coordinatePairs.innerHTML = '';
    state.transformParams = null;
    resetResults();
    disableQuickTest();
    
    // 重新添加两个默认的空坐标对
    addCoordinatePair();
    addCoordinatePair();
    
    showToast('已清空所有坐标对', 'success');
}

// ============================================
// 核心计算算法
// ============================================

/**
 * 计算坐标变换参数
 * 通过分析输入的坐标对，计算：
 * 1. X轴偏移量 (Offset X)
 * 2. Y轴偏移量 (Offset Y)
 * 3. X轴翻转 (Flip X)
 * 4. Y轴翻转 (Flip Y)
 * 5. 旋转角度 (Rotation) - 如果有的话
 */
function calculateTransformation() {
    // 验证输入数据
    const validPairs = getValidPairs();
    
    if (validPairs.length < 2) {
        showToast('请至少输入2对完整的坐标点', 'error');
        return;
    }
    
    try {
        // 分析变换类型
        const analysis = analyzeTransformation(validPairs);
        
        // 存储变换参数
        state.transformParams = analysis;
        
        // 显示结果
        displayResults(analysis, validPairs);
        
        // 显示可视化
        drawVisualization(validPairs, analysis);
        
        // 启用快速测试
        enableQuickTest();
        
        showToast('计算完成！请查看下方结果', 'success');
        
    } catch (error) {
        console.error('计算错误:', error);
        showToast('计算过程中出现错误，请检查输入数据', 'error');
    }
}

function getValidPairs() {
    return state.coordinatePairs.filter(pair => {
        return pair.prober.x !== '' && pair.prober.y !== '' &&
               pair.tester.x !== '' && pair.tester.y !== '';
    }).map(pair => ({
        prober: { x: parseFloat(pair.prober.x), y: parseFloat(pair.prober.y) },
        tester: { x: parseFloat(pair.tester.x), y: parseFloat(pair.tester.y) }
    }));
}

/**
 * 分析坐标对之间的变换关系
 * 支持的变换类型：
 * - 平移 (Translation)
 * - X轴镜像 (X-axis flip)
 * - Y轴镜像 (Y-axis flip)
 * - 90°/180°/270°旋转
 */
function analyzeTransformation(pairs) {
    const p1 = pairs[0];
    const p2 = pairs[1];
    
    // 计算两个坐标系中的向量差
    const proberDx = p2.prober.x - p1.prober.x;
    const proberDy = p2.prober.y - p1.prober.y;
    const testerDx = p2.tester.x - p1.tester.x;
    const testerDy = p2.tester.y - p1.tester.y;
    
    // 分析可能的变换类型
    let flipX = 1;  // 1 = 不翻转, -1 = 翻转
    let flipY = 1;
    let rotation = 0;  // 旋转角度（度）
    let swapAxes = false;  // 是否交换X/Y轴
    
    // 检测是否交换了X/Y轴（90°或270°旋转）
    if (Math.abs(proberDx) > 0.001 || Math.abs(proberDy) > 0.001) {
        // 检查向量是否垂直（表示90°或270°旋转）
        const dotProduct = proberDx * testerDx + proberDy * testerDy;
        const crossProduct = proberDx * testerDy - proberDy * testerDx;
        const proberLen = Math.sqrt(proberDx * proberDx + proberDy * proberDy);
        const testerLen = Math.sqrt(testerDx * testerDx + testerDy * testerDy);
        
        if (proberLen > 0.001 && testerLen > 0.001) {
            const normalizedDot = dotProduct / (proberLen * testerLen);
            const normalizedCross = crossProduct / (proberLen * testerLen);
            
            // 检查是否为平行或反平行（0°或180°旋转）
            if (Math.abs(normalizedDot) > 0.9) {
                // 平行或反平行
                if (normalizedDot < 0) {
                    rotation = 180;
                }
            } else if (Math.abs(normalizedCross) > 0.9) {
                // 垂直（90°或270°旋转）
                swapAxes = true;
                if (normalizedCross > 0) {
                    rotation = 90;
                } else {
                    rotation = 270;
                }
            }
        }
    }
    
    // 根据旋转类型计算翻转和偏移
    let offsetX, offsetY;
    
    if (!swapAxes) {
        // 没有轴交换的情况（0°或180°旋转，可能有镜像）
        
        // 检测X轴翻转
        if (Math.abs(proberDx) > 0.001) {
            flipX = Math.sign(testerDx / proberDx);
        } else if (pairs.length > 2) {
            // 尝试使用第三个点
            const p3 = pairs[2];
            const dx1 = p3.prober.x - p1.prober.x;
            const dx2 = p3.tester.x - p1.tester.x;
            if (Math.abs(dx1) > 0.001) {
                flipX = Math.sign(dx2 / dx1);
            }
        }
        
        // 检测Y轴翻转
        if (Math.abs(proberDy) > 0.001) {
            flipY = Math.sign(testerDy / proberDy);
        } else if (pairs.length > 2) {
            const p3 = pairs[2];
            const dy1 = p3.prober.y - p1.prober.y;
            const dy2 = p3.tester.y - p1.tester.y;
            if (Math.abs(dy1) > 0.001) {
                flipY = Math.sign(dy2 / dy1);
            }
        }
        
        // 确保flipX和flipY是有效值
        if (isNaN(flipX) || flipX === 0) flipX = 1;
        if (isNaN(flipY) || flipY === 0) flipY = 1;
        
        // 计算偏移量
        // Tester_X = flipX * Prober_X + offsetX
        // offsetX = Tester_X - flipX * Prober_X
        offsetX = p1.tester.x - flipX * p1.prober.x;
        offsetY = p1.tester.y - flipY * p1.prober.y;
        
    } else {
        // 有轴交换的情况（90°或270°旋转）
        // 对于90°: Tester_X = -Prober_Y + offsetX, Tester_Y = Prober_X + offsetY
        // 对于270°: Tester_X = Prober_Y + offsetX, Tester_Y = -Prober_X + offsetY
        
        if (rotation === 90) {
            // 检测是否有额外翻转
            if (Math.abs(proberDy) > 0.001) {
                flipX = -Math.sign(testerDx / proberDy);
            }
            if (Math.abs(proberDx) > 0.001) {
                flipY = Math.sign(testerDy / proberDx);
            }
            
            offsetX = p1.tester.x - flipX * (-p1.prober.y);
            offsetY = p1.tester.y - flipY * p1.prober.x;
        } else {
            // 270°
            if (Math.abs(proberDy) > 0.001) {
                flipX = Math.sign(testerDx / proberDy);
            }
            if (Math.abs(proberDx) > 0.001) {
                flipY = -Math.sign(testerDy / proberDx);
            }
            
            offsetX = p1.tester.x - flipX * p1.prober.y;
            offsetY = p1.tester.y - flipY * (-p1.prober.x);
        }
        
        // 确保flipX和flipY是有效值
        if (isNaN(flipX) || flipX === 0) flipX = 1;
        if (isNaN(flipY) || flipY === 0) flipY = 1;
    }
    
    // 计算验证误差
    const errors = pairs.map(pair => {
        const transformed = applyTransform(pair.prober, {
            offsetX, offsetY, flipX, flipY, rotation, swapAxes
        });
        return {
            errorX: Math.abs(transformed.x - pair.tester.x),
            errorY: Math.abs(transformed.y - pair.tester.y)
        };
    });
    
    const maxError = Math.max(...errors.flatMap(e => [e.errorX, e.errorY]));
    const avgError = errors.reduce((sum, e) => sum + e.errorX + e.errorY, 0) / (errors.length * 2);
    
    // 计算推荐的测试机参考点
    // 如果我们希望探针台的(0,0)对应测试机的某个点
    // 那么：Tester(Ref) = transform(Prober(0,0))
    const referencePoint = applyTransform({ x: 0, y: 0 }, {
        offsetX, offsetY, flipX, flipY, rotation, swapAxes
    });
    
    return {
        offsetX: roundToDecimals(offsetX, 4),
        offsetY: roundToDecimals(offsetY, 4),
        flipX,
        flipY,
        rotation,
        swapAxes,
        referencePoint: {
            x: roundToDecimals(referencePoint.x, 2),
            y: roundToDecimals(referencePoint.y, 2)
        },
        validation: {
            maxError: roundToDecimals(maxError, 4),
            avgError: roundToDecimals(avgError, 4),
            isValid: maxError < 0.5  // 误差小于0.5认为变换有效
        }
    };
}

/**
 * 应用变换：将探针台坐标转换为测试机坐标
 */
function applyTransform(proberCoord, params) {
    const { offsetX, offsetY, flipX, flipY, rotation, swapAxes } = params;
    
    let x, y;
    
    if (!swapAxes) {
        x = flipX * proberCoord.x + offsetX;
        y = flipY * proberCoord.y + offsetY;
    } else {
        if (rotation === 90) {
            x = flipX * (-proberCoord.y) + offsetX;
            y = flipY * proberCoord.x + offsetY;
        } else {
            // 270°
            x = flipX * proberCoord.y + offsetX;
            y = flipY * (-proberCoord.x) + offsetY;
        }
    }
    
    return { x, y };
}

/**
 * 逆变换：将测试机坐标转换为探针台坐标
 */
function applyInverseTransform(testerCoord, params) {
    const { offsetX, offsetY, flipX, flipY, rotation, swapAxes } = params;
    
    let x, y;
    
    // 先减去偏移
    const tx = testerCoord.x - offsetX;
    const ty = testerCoord.y - offsetY;
    
    if (!swapAxes) {
        x = tx / flipX;
        y = ty / flipY;
    } else {
        if (rotation === 90) {
            // 反转90°旋转
            x = ty / flipY;
            y = -tx / flipX;
        } else {
            // 反转270°旋转
            x = -ty / flipY;
            y = tx / flipX;
        }
    }
    
    return { x, y };
}

function roundToDecimals(num, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round(num * factor) / factor;
}

// ============================================
// 结果显示
// ============================================
function displayResults(analysis, pairs) {
    const flipXText = analysis.flipX === 1 ? '正常' : '镜像';
    const flipYText = analysis.flipY === 1 ? '正常' : '镜像';
    const rotationText = analysis.rotation === 0 ? '无' : `${analysis.rotation}°`;
    
    // 生成变换公式
    let formulaX, formulaY;
    
    if (!analysis.swapAxes) {
        const xSign = analysis.flipX === 1 ? '' : '-';
        const ySign = analysis.flipY === 1 ? '' : '-';
        const xOffset = analysis.offsetX >= 0 ? `+ ${analysis.offsetX}` : `- ${Math.abs(analysis.offsetX)}`;
        const yOffset = analysis.offsetY >= 0 ? `+ ${analysis.offsetY}` : `- ${Math.abs(analysis.offsetY)}`;
        
        formulaX = `Tester_X = ${xSign}Prober_X ${xOffset}`;
        formulaY = `Tester_Y = ${ySign}Prober_Y ${yOffset}`;
    } else {
        const xOffset = analysis.offsetX >= 0 ? `+ ${analysis.offsetX}` : `- ${Math.abs(analysis.offsetX)}`;
        const yOffset = analysis.offsetY >= 0 ? `+ ${analysis.offsetY}` : `- ${Math.abs(analysis.offsetY)}`;
        
        if (analysis.rotation === 90) {
            formulaX = `Tester_X = ${analysis.flipX === 1 ? '-' : ''}Prober_Y ${xOffset}`;
            formulaY = `Tester_Y = ${analysis.flipY === 1 ? '' : '-'}Prober_X ${yOffset}`;
        } else {
            formulaX = `Tester_X = ${analysis.flipX === 1 ? '' : '-'}Prober_Y ${xOffset}`;
            formulaY = `Tester_Y = ${analysis.flipY === 1 ? '-' : ''}Prober_X ${yOffset}`;
        }
    }
    
    // 验证状态
    const validationClass = analysis.validation.isValid ? 'success' : 'warning';
    const validationText = analysis.validation.isValid ? 
        '✓ 变换验证通过' : 
        '⚠ 存在较大误差，请检查输入数据';
    
    elements.resultContent.innerHTML = `
        <div class="result-summary">
            <h4>变换参数</h4>
            <div class="result-grid">
                <div class="result-item">
                    <div class="result-item-label">X轴偏移</div>
                    <div class="result-item-value">${analysis.offsetX}</div>
                </div>
                <div class="result-item">
                    <div class="result-item-label">Y轴偏移</div>
                    <div class="result-item-value">${analysis.offsetY}</div>
                </div>
                <div class="result-item">
                    <div class="result-item-label">X轴方向</div>
                    <div class="result-item-value">${flipXText}</div>
                </div>
                <div class="result-item">
                    <div class="result-item-label">Y轴方向</div>
                    <div class="result-item-value">${flipYText}</div>
                </div>
                <div class="result-item">
                    <div class="result-item-label">旋转角度</div>
                    <div class="result-item-value">${rotationText}</div>
                </div>
                <div class="result-item">
                    <div class="result-item-label">验证误差</div>
                    <div class="result-item-value">${analysis.validation.avgError}</div>
                </div>
            </div>
        </div>
        
        <div class="formula-section">
            <h4>变换公式</h4>
            <div class="formula-box">
                <div class="formula-line">
                    <span class="var">${formulaX}</span>
                </div>
                <div class="formula-line">
                    <span class="var">${formulaY}</span>
                </div>
            </div>
        </div>
        
        <div class="reference-section">
            <h4>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                推荐参考点设置 (测试机)
            </h4>
            <p style="font-size: 0.8125rem; color: var(--text-secondary); margin-bottom: 12px;">
                将测试机的参考点设置为以下坐标，可使测试机Map与探针台Map对齐（假设探针台参考点为原点）
            </p>
            <div class="reference-coords">
                <div class="reference-coord">
                    <span class="reference-coord-label">X =</span>
                    <span class="reference-coord-value">${analysis.referencePoint.x}</span>
                </div>
                <div class="reference-coord">
                    <span class="reference-coord-label">Y =</span>
                    <span class="reference-coord-value">${analysis.referencePoint.y}</span>
                </div>
            </div>
        </div>
        
        <div style="margin-top: 16px; padding: 12px; background: rgba(${validationClass === 'success' ? '16, 185, 129' : '245, 158, 11'}, 0.1); 
                    border-radius: 8px; font-size: 0.875rem; color: var(--${validationClass}-color);">
            ${validationText}
        </div>
    `;
}

function resetResults() {
    elements.resultContent.innerHTML = `
        <div class="result-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M3 9h18M9 21V9"/>
            </svg>
            <p>请输入坐标对后点击"计算变换参数"</p>
        </div>
    `;
    elements.visualizationSection.style.display = 'none';
}

// ============================================
// 可视化绘制
// ============================================
function drawVisualization(pairs, analysis) {
    elements.visualizationSection.style.display = 'block';
    
    const canvas = elements.mapCanvas;
    const ctx = canvas.getContext('2d');
    
    // 设置高DPI支持
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = rect.height;
    
    // 清空画布
    ctx.fillStyle = '#12121a';
    ctx.fillRect(0, 0, width, height);
    
    // 收集所有坐标点
    const allPoints = [];
    pairs.forEach(pair => {
        allPoints.push(pair.prober);
        allPoints.push(pair.tester);
        const transformed = applyTransform(pair.prober, analysis);
        allPoints.push(transformed);
    });
    
    // 计算坐标范围
    const xValues = allPoints.map(p => p.x);
    const yValues = allPoints.map(p => p.y);
    const minX = Math.min(...xValues) - 2;
    const maxX = Math.max(...xValues) + 2;
    const minY = Math.min(...yValues) - 2;
    const maxY = Math.max(...yValues) + 2;
    
    // 计算缩放和偏移
    const padding = 60;
    const scaleX = (width - 2 * padding) / (maxX - minX);
    const scaleY = (height - 2 * padding) / (maxY - minY);
    const scale = Math.min(scaleX, scaleY);
    
    const offsetX = padding + (width - 2 * padding - (maxX - minX) * scale) / 2;
    const offsetY = padding + (height - 2 * padding - (maxY - minY) * scale) / 2;
    
    function toScreen(point) {
        return {
            x: offsetX + (point.x - minX) * scale,
            y: height - (offsetY + (point.y - minY) * scale)  // Y轴翻转
        };
    }
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    const gridStep = Math.ceil((maxX - minX) / 10);
    for (let x = Math.floor(minX); x <= maxX; x += gridStep) {
        const p1 = toScreen({ x, y: minY });
        const p2 = toScreen({ x, y: maxY });
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }
    
    for (let y = Math.floor(minY); y <= maxY; y += gridStep) {
        const p1 = toScreen({ x: minX, y });
        const p2 = toScreen({ x: maxX, y });
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }
    
    // 绘制坐标轴
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    
    if (minX <= 0 && maxX >= 0) {
        const p1 = toScreen({ x: 0, y: minY });
        const p2 = toScreen({ x: 0, y: maxY });
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }
    
    if (minY <= 0 && maxY >= 0) {
        const p1 = toScreen({ x: minX, y: 0 });
        const p2 = toScreen({ x: maxX, y: 0 });
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }
    
    // 绘制点和连线
    pairs.forEach((pair, index) => {
        const proberScreen = toScreen(pair.prober);
        const testerScreen = toScreen(pair.tester);
        const transformed = applyTransform(pair.prober, analysis);
        const transformedScreen = toScreen(transformed);
        
        // 绘制连线（探针台到变换后）
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.4)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(proberScreen.x, proberScreen.y);
        ctx.lineTo(transformedScreen.x, transformedScreen.y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // 绘制探针台坐标点
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(proberScreen.x, proberScreen.y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制测试机坐标点
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(testerScreen.x, testerScreen.y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制变换后坐标点
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath();
        ctx.arc(transformedScreen.x, transformedScreen.y, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '11px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(`P${index + 1}(${pair.prober.x},${pair.prober.y})`, proberScreen.x, proberScreen.y - 14);
        ctx.fillText(`T${index + 1}(${pair.tester.x},${pair.tester.y})`, testerScreen.x, testerScreen.y + 20);
    });
    
    // 绘制坐标轴标签
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('X', width - 20, height / 2);
    ctx.fillText('Y', width / 2, 20);
}

// ============================================
// 快速测试功能
// ============================================
function enableQuickTest() {
    elements.quickTestCard.classList.add('enabled');
    elements.quickTestX.disabled = false;
    elements.quickTestY.disabled = false;
}

function disableQuickTest() {
    elements.quickTestCard.classList.remove('enabled');
    elements.quickTestX.disabled = true;
    elements.quickTestY.disabled = true;
    elements.quickTestX.value = '';
    elements.quickTestY.value = '';
    elements.quickResultX.textContent = '—';
    elements.quickResultY.textContent = '—';
}

function performQuickTest() {
    if (!state.transformParams) return;
    
    const x = parseFloat(elements.quickTestX.value);
    const y = parseFloat(elements.quickTestY.value);
    
    if (isNaN(x) || isNaN(y)) {
        elements.quickResultX.textContent = '—';
        elements.quickResultY.textContent = '—';
        return;
    }
    
    // 测试机坐标转探针台坐标
    const proberCoord = applyInverseTransform({ x, y }, state.transformParams);
    
    elements.quickResultX.textContent = roundToDecimals(proberCoord.x, 2);
    elements.quickResultY.textContent = roundToDecimals(proberCoord.y, 2);
}

// ============================================
// Toast 通知
// ============================================
function showToast(message, type = 'success') {
    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    // 自动移除
    setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-20px);
        }
    }
`;
document.head.appendChild(style);
