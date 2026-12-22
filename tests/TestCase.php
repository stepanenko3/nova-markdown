<?php

namespace Stepanenko3\NovaMarkdown\Tests;

use Laravel\Nova\Nova;
use Orchestra\Testbench\TestCase as Orchestra;
use Stepanenko3\NovaMarkdown\FieldServiceProvider;

abstract class TestCase extends Orchestra
{
    protected function setUp(): void
    {
        parent::setUp();

        // Laravel Nova is not installed in tests: tests/Fixtures/nova-stub stands in
        // for the few Nova classes this package uses.
        Nova::flush();
    }

    protected function getPackageProviders($app): array
    {
        return [FieldServiceProvider::class];
    }
}
