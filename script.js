 // DOM Elements
        const resultElement = document.querySelector('.result');
        const lengthElement = document.getElementById('length');
        const upperCaseElement = document.getElementById('uppercase');
        const lowerCaseElement = document.getElementById('lowercase');
        const numbersElement = document.getElementById('numbers');
        const symbolsElement = document.getElementById('symbols');
        const generateElement = document.getElementById('Generate');
        const clipboardElement = document.getElementById('clipboard');
        const categoryElement = document.getElementById('category');
        const strengthFillElement = document.getElementById('strength-fill');
        const strengthTextElement = document.getElementById('strength-text');
        const securityScoreElement = document.getElementById('security-score');
        const entropyBitsElement = document.getElementById('entropy-bits');
        const alertsElement = document.getElementById('alerts');
        const categoryInfoElement = document.getElementById('category-info');
        const exportTxtElement = document.getElementById('export-txt');
        const exportCsvElement = document.getElementById('export-csv');
        const historyContainer = document.getElementById('history-container');

        // Password history array
        let passwordHistory = [];

        // Common weak passwords and patterns
        const commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
            'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'dragon',
            'master', 'login', 'passw0rd', 'football', 'baseball', 'superman'
        ];

        const categorySettings = {
            general: { min: 12, desc: "Good for general accounts and services" },
            banking: { min: 16, desc: "Extra security recommended for financial accounts" },
            social: { min: 14, desc: "Protect your social media presence" },
            work: { min: 14, desc: "Professional accounts need strong security" },
            wifi: { min: 12, desc: "Secure your network connection" },
            gaming: { min: 12, desc: "Protect your gaming accounts and progress" },
            email: { min: 16, desc: "Email is often used for password recovery" }
        };

        const randomFunc = {
            lower: getRandomLowerCase,
            upper: getRandomUpperCase,
            number: getRandomNumbers,
            symbol: getSymbols
        };

        // Event Listeners
        generateElement.addEventListener('click', generateNewPassword);
        categoryElement.addEventListener('change', updateCategoryInfo);
        lengthElement.addEventListener('input', () => {
            if (resultElement.innerText !== 'Click generate to create password') {
                generateNewPassword();
            }
        });
        exportTxtElement.addEventListener('click', exportAsTxt);
        exportCsvElement.addEventListener('click', exportAsCsv);

        // Generate new password
        function generateNewPassword() {
            const length = parseInt(lengthElement.value);
            const hasLower = lowerCaseElement.checked;
            const hasUpper = upperCaseElement.checked;
            const hasNumber = numbersElement.checked;
            const hasSymbol = symbolsElement.checked;
            const category = categoryElement.value;

            // Apply category-specific settings
            const minLength = categorySettings[category].min;
            if (length < minLength) {
                lengthElement.value = minLength;
            }

            const password = generatePassword(hasLower, hasUpper, hasNumber, hasSymbol, parseInt(lengthElement.value));
            
            if (password) {
                resultElement.innerText = password;
                analyzePassword(password);
                addToHistory(password, category);
            } else {
                resultElement.innerText = 'Select at least one character type';
                resetAnalysis();
            }
        }

        function generatePassword(lower, upper, number, symbol, length) {
            let generatedPassword = '';
            const typeCount = lower + upper + number + symbol;

            const typeArr = [];
            if (lower) typeArr.push('lower');
            if (upper) typeArr.push('upper');
            if (number) typeArr.push('number');
            if (symbol) typeArr.push('symbol');

            if (typeCount === 0) {
                return '';
            }

            for (let i = 0; i < length; i++) {
                const randomType = typeArr[Math.floor(Math.random() * typeArr.length)];
                generatedPassword += randomFunc[randomType]();
            }

            return generatedPassword;
        }

        // Password analysis functions
        function analyzePassword(password) {
            const strength = calculateStrength(password);
            const score = calculateSecurityScore(password);
            const entropy = calculateEntropy(password);
            
            updateStrengthIndicator(strength, score);
            updateSecurityScore(score, entropy);
            checkForPatterns(password);
            checkDictionary(password);
        }

        function calculateStrength(password) {
            let score = 0;
            
            // Length bonus
            if (password.length >= 8) score += 20;
            if (password.length >= 12) score += 20;
            if (password.length >= 16) score += 20;
            
            // Character variety
            if (/[a-z]/.test(password)) score += 10;
            if (/[A-Z]/.test(password)) score += 10;
            if (/[0-9]/.test(password)) score += 10;
            if (/[^a-zA-Z0-9]/.test(password)) score += 10;
            
            return Math.min(100, score);
        }

        function calculateSecurityScore(password) {
            let score = 0;
            
            // Base score from length
            score += Math.min(30, password.length * 2);
            
            // Character set variety
            let charSets = 0;
            if (/[a-z]/.test(password)) charSets++;
            if (/[A-Z]/.test(password)) charSets++;
            if (/[0-9]/.test(password)) charSets++;
            if (/[^a-zA-Z0-9]/.test(password)) charSets++;
            
            score += charSets * 15;
            
            // Penalty for patterns
            if (hasRepeatingChars(password)) score -= 10;
            if (hasSequentialChars(password)) score -= 15;
            if (isCommonPassword(password.toLowerCase())) score -= 30;
            
            return Math.max(0, Math.min(100, score));
        }

        function calculateEntropy(password) {
            let charset = 0;
            if (/[a-z]/.test(password)) charset += 26;
            if (/[A-Z]/.test(password)) charset += 26;
            if (/[0-9]/.test(password)) charset += 10;
            if (/[^a-zA-Z0-9]/.test(password)) charset += 32;
            
            return Math.round(password.length * Math.log2(charset));
        }

        function updateStrengthIndicator(strength, score) {
            let level, className;
            
            if (score < 21) {
                level = 'Very Weak';
                className = 'strength-weak';
            } else if (score < 41) {
                level = 'Weak';
                className = 'strength-fair';
            } else if (score < 61) {
                level = 'Fair';
                className = 'strength-good';
            } else if (score < 81) {
                level = 'Strong';
                className = 'strength-strong';
            } else {
                level = 'Very Strong';
                className = 'strength-very-strong';
            }
            
            strengthTextElement.textContent = level;
            strengthFillElement.className = `strength-fill ${className}`;
            strengthFillElement.style.width = `${score}%`;
        }

        function updateSecurityScore(score, entropy) {
            securityScoreElement.textContent = score;
            entropyBitsElement.textContent = entropy;
        }

        // Pattern detection
        function checkForPatterns(password) {
            clearAlerts();
            
            if (hasRepeatingChars(password)) {
                addAlert('warning', 'Password contains repeating characters');
            }
            
            if (hasSequentialChars(password)) {
                addAlert('warning', 'Password contains sequential characters');
            }
            
            if (password.length < 12) {
                addAlert('info', 'Consider using a longer password for better security');
            }
        }

        function hasRepeatingChars(password) {
            return /(.)\1{2,}/.test(password);
        }

        function hasSequentialChars(password) {
            const sequences = ['123', '234', '345', '456', '567', '678', '789', 'abc', 'bcd', 'cde', 'def'];
            return sequences.some(seq => password.toLowerCase().includes(seq));
        }

        // Dictionary check
        function checkDictionary(password) {
            if (isCommonPassword(password.toLowerCase())) {
                addAlert('danger', 'This password appears in common password lists - avoid using it');
            }
            
            // Check for common words
            const words = password.toLowerCase().match(/[a-z]{4,}/g);
            if (words && words.length > 0) {
                addAlert('info', 'Avoid using dictionary words in passwords');
            }
        }

        function isCommonPassword(password) {
            return commonPasswords.includes(password);
        }

        // Alert system
        function addAlert(type, message) {
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type}`;
            alertDiv.innerHTML = `<i class="fas fa-${getAlertIcon(type)}"></i> ${message}`;
            alertsElement.appendChild(alertDiv);
        }

        function getAlertIcon(type) {
            switch(type) {
                case 'warning': return 'exclamation-triangle';
                case 'danger': return 'times-circle';
                case 'info': return 'info-circle';
                default: return 'info-circle';
            }
        }

        function clearAlerts() {
            alertsElement.innerHTML = '';
        }

        function resetAnalysis() {
            strengthTextElement.textContent = 'Not Generated';
            strengthFillElement.style.width = '0%';
            securityScoreElement.textContent = '0';
            entropyBitsElement.textContent = '0';
            clearAlerts();
        }

        // Category information
        function updateCategoryInfo() {
            const category = categoryElement.value;
            const info = categorySettings[category];
            categoryInfoElement.innerHTML = `
                <i class="fas fa-info-circle"></i>
                <span><strong>${category.charAt(0).toUpperCase() + category.slice(1)} passwords:</strong> ${info.desc}. Minimum ${info.min} characters recommended.</span>
            `;
        }

        // Password history
        function addToHistory(password, category) {
            const historyItem = {
                password: password,
                category: category,
                timestamp: new Date().toLocaleString(),
                strength: strengthTextElement.textContent,
                score: securityScoreElement.textContent
            };
            
            passwordHistory.unshift(historyItem);
            if (passwordHistory.length > 10) {
                passwordHistory = passwordHistory.slice(0, 10);
            }
            
            updateHistoryDisplay();
        }

        function updateHistoryDisplay() {
            historyContainer.innerHTML = '';
            passwordHistory.forEach((item, index) => {
                const historyDiv = document.createElement('div');
                historyDiv.className = 'history-item';
                historyDiv.innerHTML = `
                    <div>
                        <div style="font-weight: bold;">${item.password}</div>
                        <div style="font-size: 12px; color: #666;">${item.category} - ${item.strength} (${item.score}/100)</div>
                    </div>
                    <button class="copy-btn-small" onclick="copyToClipboard('${item.password}')">Copy</button>
                `;
                historyContainer.appendChild(historyDiv);
            });
        }

        // Export functionality
        function exportAsTxt() {
            if (passwordHistory.length === 0) {
                alert('No passwords to export. Generate some passwords first!');
                return;
            }
            
            let content = 'Password Export - ' + new Date().toLocaleString() + '\n';
            content += '='.repeat(50) + '\n\n';
            
            passwordHistory.forEach((item, index) => {
                content += `Password ${index + 1}: ${item.password}\n`;
                content += `Category: ${item.category}\n`;
                content += `Strength: ${item.strength} (${item.score}/100)\n`;
                content += `Generated: ${item.timestamp}\n`;
                content += '-'.repeat(30) + '\n\n';
            });
            
            downloadFile('passwords.txt', content, 'text/plain');
        }

        function exportAsCsv() {
            if (passwordHistory.length === 0) {
                alert('No passwords to export. Generate some passwords first!');
                return;
            }
            
            let content = 'Password,Category,Strength,Score,Generated\n';
            passwordHistory.forEach(item => {
                content += `"${item.password}","${item.category}","${item.strength}","${item.score}","${item.timestamp}"\n`;
            });
            
            downloadFile('passwords.csv', content, 'text/csv');
        }

        function downloadFile(filename, content, contentType) {
            const blob = new Blob([content], { type: contentType });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        }

        // Character generation functions
        function getRandomLowerCase() {
            return String.fromCharCode(Math.floor(Math.random() * 26) + 97);
        }

        function getRandomUpperCase() {
            return String.fromCharCode(Math.floor(Math.random() * 26) + 65);
        }

        function getRandomNumbers() {
            return String.fromCharCode(Math.floor(Math.random() * 10) + 48);
        }

        function getSymbols() {
            const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
            return symbols[Math.floor(Math.random() * symbols.length)];
        }

        // Clipboard functionality
        clipboardElement.addEventListener('click', async () => {
            const password = resultElement.innerText;

            if (!password || password === 'Click generate to create password' || password === 'Select at least one character type') {
                alert('Generate a password first!');
                return;
            }

            await copyToClipboard(password);
        });

        // Global clipboard function
        async function copyToClipboard(text) {
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(text);
                    alert('Password copied to clipboard!');
                } else {
                    const textarea = document.createElement('textarea');
                    textarea.value = text;
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand('copy');
                    textarea.remove();
                    alert('Password copied to clipboard!');
                }
            } catch (err) {
                console.error('Failed to copy password: ', err);
                alert('Failed to copy password to clipboard');
            }
        }

        // Initialize
        window.addEventListener('load', () => {
            updateCategoryInfo();
            generateNewPassword();
        });