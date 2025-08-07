document.addEventListener('DOMContentLoaded', function() {
    // Create calculator elements
    const app = document.getElementById('app');
    
    const calculator = document.createElement('div');
    calculator.className = 'calculator';
    
    const display = document.createElement('div');
    display.className = 'display mb-3';
    display.id = 'display';
    display.textContent = '0';
    
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'button-container';
    
    // Memory buttons
    const memoryButtons = [
        { text: 'MC', class: 'btn-memory', action: 'memoryClear' },
        { text: 'M+', class: 'btn-memory', action: 'memoryAdd' },
        { text: 'M-', class: 'btn-memory', action: 'memorySubtract' },
        { text: 'MR', class: 'btn-memory', action: 'memoryRecall' }
    ];
    
    // Operator buttons
    const operatorButtons = [
        { text: 'C', class: 'btn-clear', action: 'clear' },
        { text: '⌫', class: 'btn-operator', action: 'backspace' },
        { text: '%', class: 'btn-operator', action: 'modulus' },
        { text: '/', class: 'btn-operator', action: 'divide' },
        { text: '7', class: 'btn-number', action: 'number' },
        { text: '8', class: 'btn-number', action: 'number' },
        { text: '9', class: 'btn-number', action: 'number' },
        { text: '*', class: 'btn-operator', action: 'multiply' },
        { text: '4', class: 'btn-number', action: 'number' },
        { text: '5', class: 'btn-number', action: 'number' },
        { text: '6', class: 'btn-number', action: 'number' },
        { text: '-', class: 'btn-operator', action: 'subtract' },
        { text: '1', class: 'btn-number', action: 'number' },
        { text: '2', class: 'btn-number', action: 'number' },
        { text: '3', class: 'btn-number', action: 'number' },
        { text: '+', class: 'btn-operator', action: 'add' },
        { text: '0', class: 'btn-number', action: 'number' },
        { text: '.', class: 'btn-number', action: 'decimal' },
        { text: '=', class: 'btn-equals', action: 'equals' }
    ];
    
    // Create memory buttons
    memoryButtons.forEach(button => {
        const btn = document.createElement('button');
        btn.className = `btn btn-calc ${button.class}`;
        btn.textContent = button.text;
        btn.dataset.action = button.action;
        buttonContainer.appendChild(btn);
    });
    
    // Create operator and number buttons
    operatorButtons.forEach(button => {
        const btn = document.createElement('button');
        btn.className = `btn btn-calc ${button.class}`;
        btn.textContent = button.text;
        btn.dataset.action = button.action;
        if (button.action === 'number' || button.action === 'decimal') {
            btn.dataset.value = button.text;
        } else {
            btn.dataset.value = button.text === '⌫' ? 'backspace' : button.text;
        }
        buttonContainer.appendChild(btn);
    });
    
    calculator.appendChild(display);
    calculator.appendChild(buttonContainer);
    app.appendChild(calculator);
    
    // Calculator state
    let currentInput = '0';
    let previousInput = '';
    let operation = null;
    let resetInput = false;
    
    // Memory functions
    function memoryClear() {
        localStorage.removeItem('calculatorMemory');
    }
    
    function memoryAdd() {
        const result = calculate();
        if (result !== null) {
            const currentMemory = parseFloat(localStorage.getItem('calculatorMemory') || 0);
            localStorage.setItem('calculatorMemory', (currentMemory + result).toString());
        }
    }
    
    function memorySubtract() {
        const result = calculate();
        if (result !== null) {
            const currentMemory = parseFloat(localStorage.getItem('calculatorMemory') || 0);
            localStorage.setItem('calculatorMemory', (currentMemory - result).toString());
        }
    }
    
    function memoryRecall() {
        const memoryValue = localStorage.getItem('calculatorMemory');
        if (memoryValue) {
            currentInput = memoryValue;
            updateDisplay();
        }
    }
    
    // Update display
    function updateDisplay() {
        display.textContent = currentInput;
    }
    
    // Append number
    function appendNumber(number) {
        if (currentInput === '0' || resetInput) {
            currentInput = number;
            resetInput = false;
        } else {
            currentInput += number;
        }
    }
    
    // Add decimal point
    function appendDecimal() {
        if (resetInput) {
            currentInput = '0.';
            resetInput = false;
            return;
        }
        
        if (!currentInput.includes('.')) {
            currentInput += '.';
        }
    }
    
    // Handle operations
    function handleOperation(op) {
        if (currentInput === '0' && op !== 'C' && op !== '⌫') return;
        
        switch (op) {
            case 'C':
                currentInput = '0';
                previousInput = '';
                operation = null;
                break;
            case '⌫':
                if (currentInput.length === 1) {
                    currentInput = '0';
                } else {
                    currentInput = currentInput.slice(0, -1);
                }
                break;
            case '=':
                if (operation && previousInput) {
                    const result = calculate();
                    currentInput = result !== null ? result.toString() : 'Error';
                    operation = null;
                    previousInput = '';
                    resetInput = true;
                }
                break;
            default:
                if (previousInput && operation && !resetInput) {
                    const result = calculate();
                    currentInput = result !== null ? result.toString() : 'Error';
                    previousInput = currentInput;
                } else {
                    previousInput = currentInput;
                }
                resetInput = true;
                operation = op;
        }
        
        updateDisplay();
    }
    
    // Perform calculation
    function calculate() {
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);
        
        if (isNaN(prev)) return current;
        if (isNaN(current)) return null;
        
        switch (operation) {
            case '+': return prev + current;
            case '-': return prev - current;
            case '*': return prev * current;
            case '/': return current === 0 ? null : prev / current;
            case '%': return prev % current;
            default: return null;
        }
    }
    
    // Handle button clicks
    buttonContainer.addEventListener('click', function(e) {
        if (e.target.tagName === 'BUTTON') {
            const action = e.target.dataset.action;
            const value = e.target.dataset.value;
            
            switch (action) {
                case 'number':
                    appendNumber(value);
                    updateDisplay();
                    break;
                case 'decimal':
                    appendDecimal();
                    updateDisplay();
                    break;
                case 'memoryClear':
                    memoryClear();
                    break;
                case 'memoryAdd':
                    memoryAdd();
                    break;
                case 'memorySubtract':
                    memorySubtract();
                    break;
                case 'memoryRecall':
                    memoryRecall();
                    updateDisplay();
                    break;
                default:
                    handleOperation(value);
            }
        }
    });
    
    // Handle keyboard input
    document.addEventListener('keydown', function(e) {
        if (e.key >= '0' && e.key <= '9') {
            appendNumber(e.key);
            updateDisplay();
        } else if (e.key === '.') {
            appendDecimal();
            updateDisplay();
        } else if (['+', '-', '*', '/', '%'].includes(e.key)) {
            handleOperation(e.key);
        } else if (e.key === 'Enter' || e.key === '=') {
            handleOperation('=');
        } else if (e.key === 'Backspace') {
            handleOperation('⌫');
        } else if (e.key === 'Escape') {
            handleOperation('C');
        } else if (!e.ctrlKey && !e.altKey && !e.metaKey) {
            alert('Only numbers are allowed');
        }
    });
    
    // Test suite
    document.getElementById('run-tests').addEventListener('click', function() {
        const testResults = document.getElementById('test-results');
        testResults.innerHTML = '';
        
        const tests = [
            { name: 'Addition', expression: '2+3', expected: 5 },
            { name: 'Subtraction', expression: '5-2', expected: 3 },
            { name: 'Multiplication', expression: '4*3', expected: 12 },
            { name: 'Division', expression: '10/2', expected: 5 },
            { name: 'Modulus', expression: '10%3', expected: 1 },
            { name: 'Decimal', expression: '3.5+2.5', expected: 6 },
            { name: 'Chained operations', expression: '2+3*4', expected: 14 },
            { name: 'Division by zero', expression: '5/0', expected: null }
        ];
        
        let passed = 0;
        
        tests.forEach(test => {
            // Simulate button presses
            currentInput = '0';
            previousInput = '';
            operation = null;
            resetInput = false;
            
            // Process each character in the expression
            for (const char of test.expression) {
                if (char >= '0' && char <= '9') {
                    appendNumber(char);
                } else if (char === '.') {
                    appendDecimal();
                } else if (['+', '-', '*', '/', '%'].includes(char)) {
                    handleOperation(char);
                }
            }
            
            // Press equals
            handleOperation('=');
            
            // Check result
            const result = currentInput === 'Error' ? null : parseFloat(currentInput);
            const isSuccess = result === test.expected || 
                             (isNaN(result) && test.expected === null);
            
            if (isSuccess) passed++;
            
            // Create test result element
            const testElement = document.createElement('div');
            testElement.className = `alert alert-${isSuccess ? 'success' : 'danger'}`;
            testElement.innerHTML = `
                <strong>${test.name}:</strong> ${test.expression} = 
                ${test.expected === null ? 'Error' : test.expected} 
                <span class="float-end">${isSuccess ? '✓ Passed' : '✗ Failed'}</span>
            `;
            
            testResults.appendChild(testElement);
        });
        
        // Summary
        const summary = document.createElement('div');
        summary.className = `alert alert-${passed === tests.length ? 'success' : 'info'}`;
        summary.innerHTML = `
            <strong>Test Summary:</strong> ${passed} out of ${tests.length} tests passed
            (${Math.round((passed / tests.length) * 100)}%)
        `;
        testResults.appendChild(summary);
    });
});