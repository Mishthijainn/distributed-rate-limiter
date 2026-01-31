import autocannon, { Result } from 'autocannon';
import { env } from '../src/config/env';

const targetUrl = `http://localhost:${env.PORT}`;

async function runBenchmark() {
    console.log('🚀 Starting benchmark...');
    console.log(`Target: ${targetUrl}/api/resource`);

    const instance = autocannon({
        url: `${targetUrl}/api/resource`,
        connections: 100, // 100 concurrent connections
        duration: 10,     // 10 seconds
        pipelining: 1,
        headers: {
            'x-api-key': 'benchmark-key'
        }
    }, (err: any, result: Result) => {
        if (err) {
            console.error(err);
            return;
        }
        printResult(result);
    });

    autocannon.track(instance, { renderProgressBar: true });
}

function printResult(result: Result) {
    console.log('\n📊 Benchmark Results:');
    console.log(`Duration: ${result.duration}s`);
    console.log(`Requests/sec: ${result.requests.average}`);
    console.log(`Latency (ms):`);
    console.log(`  p50: ${result.latency.p50}`);
    console.log(`  p99: ${result.latency.p99}`);
    console.log(`  Max: ${result.latency.max}`);
    console.log(`Total Requests: ${result.requests.total}`);
    console.log(`Timeouts: ${result.errors}`);
    console.log(`2xx: ${result['2xx']}`);
    console.log(`429: ${result.non2xx}`);
}

runBenchmark();
