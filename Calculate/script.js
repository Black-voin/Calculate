class Calculator {
    constructor() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.memory = 0;
        this.isMemorySet = false;
        this.isScientificMode = false;
        
        this.currentOperationElement = document.getElementById('currentOperation');
        this.previousOperationElement = document.getElementById('previousOperation');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        
        this.initEventListeners();
        this.updateDisplay();
        this.setupKeyboardSupport();
    }
    
    initEventListeners() {
        // Кнопки цифр
        document.querySelectorAll('.number').forEach(button => {
            button.addEventListener('click', () => {
                this.appendNumber(button.dataset.number);
            });
        });
        
        // Кнопки операторов
        document.querySelectorAll('.operator').forEach(button => {
            button.addEventListener('click', () => {
                this.chooseOperation(button.dataset.action);
            });
        });
        
        // Функциональные кнопки
        document.querySelectorAll('.function').forEach(button => {
            button.addEventListener('click', () => {
                this.executeFunction(button.dataset.action);
            });
        });
        
        // Научные функции
        document.querySelectorAll('.scientific').forEach(button => {
            button.addEventListener('click', () => {
                this.executeScientific(button.dataset.action);
            });
        });
        
        // Кнопки режимов
        document.getElementById('basicMode').addEventListener('click', () => {
            this.toggleMode(false);
        });
        
        document.getElementById('scientificMode').addEventListener('click', () => {
            this.toggleMode(true);
        });
    }
    
    setupKeyboardSupport() {
        document.addEventListener('keydown', event => {
            const key = event.key;
            
            // Цифры
            if (/^[0-9]$/.test(key)) {
                this.appendNumber(key);
                return;
            }
            
            // Точка
            if (key === '.' || key === ',') {
                this.appendNumber('.');
                return;
            }
            
            // Операторы
            if (['+', '-', '*', '/'].includes(key)) {
                let operation;
                switch(key) {
                    case '+': operation = 'add'; break;
                    case '-': operation = 'subtract'; break;
                    case '*': operation = 'multiply'; break;
                    case '/': operation = 'divide'; break;
                }
                this.chooseOperation(operation);
                return;
            }
            
            // Равно и Enter
            if (key === '=' || key === 'Enter') {
                this.compute();
                return;
            }
            
            // Удаление
            if (key === 'Backspace') {
                this.delete();
                return;
            }
            
            // Очистка
            if (key === 'Escape' || key === 'Delete') {
                this.clear();
                return;
            }
            
            // Процент
            if (key === '%') {
                this.percent();
                return;
            }
            
            // Память
            if (key === 'm' || key === 'M') {
                if (event.ctrlKey) {
                    this.memoryClear();
                } else {
                    this.memoryRecall();
                }
                return;
            }
        });
    }
    
    toggleMode(scientific) {
        this.isScientificMode = scientific;
        
        // Обновление кнопок режима
        document.getElementById('basicMode').classList.toggle('active', !scientific);
        document.getElementById('scientificMode').classList.toggle('active', scientific);
        
        // Показать/скрыть научные функции
        document.querySelectorAll('.scientific').forEach(btn => {
            btn.classList.toggle('show', scientific);
        });
        
        // Изменить размер сетки кнопок
        const buttonsContainer = document.querySelector('.buttons');
        if (scientific) {
            buttonsContainer.style.gridTemplateColumns = 'repeat(4, 1fr)';
        } else {
            buttonsContainer.style.gridTemplateColumns = 'repeat(4, 1fr)';
        }
    }
    
    appendNumber(number) {
        // Если текущее значение "0", заменить его
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            // Проверка на наличие точки
            if (number === '.' && this.currentOperand.includes('.')) return;
            
            this.currentOperand += number;
        }
        
        this.updateDisplay();
    }
    
    chooseOperation(action) {
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = action;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        
        this.updateDisplay();
    }
    
    executeFunction(action) {
        switch(action) {
            case 'clear':
                this.clear();
                break;
            case 'delete':
                this.delete();
                break;
            case 'equals':
                this.compute();
                break;
            case 'percent':
                this.percent();
                break;
            case 'plus-minus':
                this.plusMinus();
                break;
            case 'memory-clear':
                this.memoryClear();
                break;
            case 'memory-recall':
                this.memoryRecall();
                break;
            case 'memory-add':
                this.memoryAdd();
                break;
            case 'memory-subtract':
                this.memorySubtract();
                break;
        }
    }
    
    executeScientific(action) {
        const current = parseFloat(this.currentOperand);
        
        switch(action) {
            case 'square':
                this.currentOperand = (current * current).toString();
                break;
            case 'square-root':
                if (current >= 0) {
                    this.currentOperand = Math.sqrt(current).toString();
                } else {
                    this.currentOperand = 'Ошибка';
                }
                break;
            case 'inverse':
                if (current !== 0) {
                    this.currentOperand = (1 / current).toString();
                } else {
                    this.currentOperand = 'Ошибка';
                }
                break;
            case 'power':
                // Для x^y нужны два операнда
                this.operation = 'power';
                this.previousOperand = this.currentOperand;
                this.currentOperand = '';
                break;
        }
        
        this.updateDisplay();
    }
    
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch(this.operation) {
            case 'add':
                computation = prev + current;
                break;
            case 'subtract':
                computation = prev - current;
                break;
            case 'multiply':
                computation = prev * current;
                break;
            case 'divide':
                if (current === 0) {
                    this.currentOperand = 'Ошибка';
                    this.previousOperand = '';
                    this.operation = undefined;
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            case 'power':
                computation = Math.pow(prev, current);
                break;
            default:
                return;
        }
        
        // Округление для избежания ошибок с плавающей точкой
        computation = Math.round(computation * 100000000) / 100000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        
        this.updateDisplay();
    }
    
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.updateDisplay();
    }
    
    delete() {
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
        this.updateDisplay();
    }
    
    percent() {
        const current = parseFloat(this.currentOperand);
        
        if (this.previousOperand === '' || this.operation === undefined) {
            this.currentOperand = (current / 100).toString();
        } else {
            const prev = parseFloat(this.previousOperand);
            this.currentOperand = (prev * current / 100).toString();
        }
        
        this.updateDisplay();
    }
    
    plusMinus() {
        const current = parseFloat(this.currentOperand);
        this.currentOperand = (-current).toString();
        this.updateDisplay();
    }
    
    memoryClear() {
        this.memory = 0;
        this.isMemorySet = false;
        this.updateMemoryIndicator();
    }
    
    memoryRecall() {
        if (this.isMemorySet) {
            this.currentOperand = this.memory.toString();
            this.updateDisplay();
        }
    }
    
    memoryAdd() {
        const current = parseFloat(this.currentOperand);
        if (!isNaN(current)) {
            this.memory += current;
            this.isMemorySet = true;
            this.updateMemoryIndicator();
        }
    }
    
    memorySubtract() {
        const current = parseFloat(this.currentOperand);
        if (!isNaN(current)) {
            this.memory -= current;
            this.isMemorySet = true;
            this.updateMemoryIndicator();
        }
    }
    
    updateMemoryIndicator() {
        if (this.isMemorySet) {
            this.memoryIndicator.textContent = `M: ${this.memory}`;
        } else {
            this.memoryIndicator.textContent = '';
        }
    }
    
    updateDisplay() {
        this.currentOperationElement.textContent = this.currentOperand;
        
        let operatorSymbol = '';
        switch(this.operation) {
            case 'add': operatorSymbol = '+'; break;
            case 'subtract': operatorSymbol = '-'; break;
            case 'multiply': operatorSymbol = '×'; break;
            case 'divide': operatorSymbol = '÷'; break;
            case 'power': operatorSymbol = '^'; break;
        }
        
        if (this.previousOperand !== '') {
            this.previousOperationElement.textContent = 
                `${this.previousOperand} ${operatorSymbol}`;
        } else {
            this.previousOperationElement.textContent = '';
        }
        
        this.updateMemoryIndicator();
    }
}

// Инициализация калькулятора при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new Calculator();
});