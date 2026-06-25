#!/usr/bin/env node

/**
 * API Connection Verification Script
 * Checks if all services are properly connected
 * Run with: node verify-connections.js
 */

const http = require('http');

const COLORS = {
    RESET: '\x1b[0m',
    RED: '\x1b[31m',
    GREEN: '\x1b[32m',
    YELLOW: '\x1b[33m',
    BLUE: '\x1b[34m',
    CYAN: '\x1b[36m'
};

function log(message, color = 'RESET') {
    console.log(`${COLORS[color]}${message}${COLORS.RESET}`);
}

function printHeader() {
    console.log('\n');
    log('╔════════════════════════════════════════════════════════════╗', 'CYAN');
    log('║  Smart Convenience Store - Connection Verification        ║', 'CYAN');
    log('╚════════════════════════════════════════════════════════════╝', 'CYAN');
    console.log('');
}

function testConnection(name, host, port, path = '/') {
    return new Promise((resolve) => {
        const options = {
            hostname: host,
            port: port,
            path: path,
            method: 'GET',
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            const statusColor = res.statusCode === 200 ? 'GREEN' : 'YELLOW';
            resolve({
                name,
                success: true,
                status: res.statusCode,
                url: `http://${host}:${port}${path}`
            });
            res.on('data', () => {}); // Consume data
        });

        req.on('error', (error) => {
            resolve({
                name,
                success: false,
                error: error.message,
                url: `http://${host}:${port}${path}`
            });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({
                name,
                success: false,
                error: 'Connection timeout',
                url: `http://${host}:${port}${path}`
            });
        });

        req.end();
    });
}

async function runTests() {
    printHeader();

    const tests = [
        // Backend API
        { name: '🔧 Backend API', host: 'localhost', port: 5000, path: '/' },
        { name: '📦 Products Endpoint', host: 'localhost', port: 5000, path: '/api/products' },
        { name: '📋 Orders Endpoint', host: 'localhost', port: 5000, path: '/api/orders' },
        { name: '💬 Chatbot Endpoint', host: 'localhost', port: 5000, path: '/api/chatbot' },
        { name: '📊 Reports Endpoint', host: 'localhost', port: 5000, path: '/api/reports/summary' },
        { name: '👥 Employees Endpoint', host: 'localhost', port: 5000, path: '/api/employees' },
        
        // Web Admin
        { name: '💻 Web Admin UI', host: 'localhost', port: 5173, path: '/' },
    ];

    log('Starting connection tests...\n', 'BLUE');

    const results = await Promise.all(
        tests.map(test => testConnection(test.name, test.host, test.port, test.path))
    );

    // Display results
    log('═══════════════════════════════════════════════════════════', 'CYAN');
    log('  Test Results', 'CYAN');
    log('═══════════════════════════════════════════════════════════\n', 'CYAN');

    let allPassed = true;
    for (const result of results) {
        if (result.success) {
            log(`✅ ${result.name}`, 'GREEN');
            log(`   Status: ${result.status}`, 'GREEN');
        } else {
            log(`❌ ${result.name}`, 'RED');
            log(`   Error: ${result.error}`, 'RED');
            allPassed = false;
        }
        log(`   URL: ${result.url}`, 'YELLOW');
        console.log('');
    }

    // Summary
    log('═══════════════════════════════════════════════════════════\n', 'CYAN');

    if (allPassed) {
        log('✅ All connections successful!', 'GREEN');
        log('\n📌 Next Steps:', 'BLUE');
        log('  1. Open Web Admin: http://localhost:5173', 'BLUE');
        log('  2. Check the Dashboard for real-time data', 'BLUE');
        log('  3. Start Flutter app: flutter run', 'BLUE');
        log('  4. Test creating products/orders\n', 'BLUE');
    } else {
        log('❌ Some connections failed!', 'RED');
        log('\n📌 Troubleshooting:', 'BLUE');
        log('  1. Backend API not running?', 'BLUE');
        log('     → Run: cd backend_api && npm start', 'BLUE');
        log('  2. Web Admin not running?', 'BLUE');
        log('     → Run: cd web_admin && npm run dev', 'BLUE');
        log('  3. Check .env credentials', 'BLUE');
        log('  4. Check firewall settings\n', 'BLUE');
    }

    console.log('═══════════════════════════════════════════════════════════\n');

    return allPassed ? 0 : 1;
}

// Run tests
runTests().then(exitCode => process.exit(exitCode));
