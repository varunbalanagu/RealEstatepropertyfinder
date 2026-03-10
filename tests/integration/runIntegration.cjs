const fs = require('fs');
const path = require('path');
const { runCLI } = require('jest');

async function main() {
  const rootDir = process.cwd();
  const resultsDir = path.join(rootDir, 'test-results');
  const screenshotsDir = path.join(resultsDir, 'screenshots');
  fs.mkdirSync(resultsDir, { recursive: true });
  fs.mkdirSync(screenshotsDir, { recursive: true });

  const { results } = await runCLI(
    {
      config: JSON.stringify({
        testEnvironment: 'node',
        testTimeout: 60000,
        testMatch: ['**/tests/integration/**/*.test.js']
      }),
      runInBand: true,
      json: true,
      testLocationInResults: true
    },
    [rootDir]
  );

  const normalizeAssertions = (suiteResult) => {
    if (Array.isArray(suiteResult.assertionResults) && suiteResult.assertionResults.length > 0) {
      return suiteResult.assertionResults;
    }
    if (Array.isArray(suiteResult.testResults) && suiteResult.testResults.length > 0) {
      return suiteResult.testResults;
    }
    return [];
  };

  const integrationReport = {
    success: results.success,
    numTotalTests: results.numTotalTests,
    numPassedTests: results.numPassedTests,
    numFailedTests: results.numFailedTests,
    testResults: results.testResults.map((tr) => ({
      file: tr.name || tr.testFilePath,
      status: tr.status || (tr.numFailingTests > 0 ? 'failed' : 'passed'),
      assertionResults: normalizeAssertions(tr).map((a) => ({
        title: a.title,
        status: a.status,
        failureMessages: a.failureMessages
      }))
    }))
  };

  const geospatialTests = [];
  for (const tr of integrationReport.testResults) {
    for (const a of tr.assertionResults) {
      if (/map|geo|radius|boundary|autocomplete|amenit/i.test(a.title)) {
        geospatialTests.push({ title: a.title, status: a.status });
      }
    }
  }

  const geospatialSummary = {
    generatedAt: new Date().toISOString(),
    totalGeospatialTests: geospatialTests.length,
    passed: geospatialTests.filter((t) => t.status === 'passed').length,
    failed: geospatialTests.filter((t) => t.status === 'failed').length,
    tests: geospatialTests
  };

  fs.writeFileSync(path.join(resultsDir, 'integration-report.json'), JSON.stringify(integrationReport, null, 2));
  fs.writeFileSync(path.join(resultsDir, 'geospatial-test-summary.json'), JSON.stringify(geospatialSummary, null, 2));

  if (!results.success) {
    process.exit(1);
  }
}

main().catch((error) => {
  const resultsDir = path.join(process.cwd(), 'test-results');
  fs.mkdirSync(resultsDir, { recursive: true });
  fs.mkdirSync(path.join(resultsDir, 'screenshots'), { recursive: true });
  fs.writeFileSync(
    path.join(resultsDir, 'integration-report.json'),
    JSON.stringify({ success: false, error: String(error) }, null, 2)
  );
  fs.writeFileSync(
    path.join(resultsDir, 'geospatial-test-summary.json'),
    JSON.stringify({ success: false, error: String(error) }, null, 2)
  );
  process.exit(1);
});
