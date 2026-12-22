<?php

namespace Stepanenko3\NovaMarkdown\Tests;

use Illuminate\Http\Request;
use Laravel\Nova\Events\ServingNova;
use Laravel\Nova\Fields\Filters\TextFilter;
use Laravel\Nova\Http\Requests\NovaRequest;
use Laravel\Nova\Nova;
use PHPUnit\Framework\Attributes\Test;
use Stepanenko3\NovaMarkdown\Markdown;

class MarkdownTest extends TestCase
{
    #[Test]
    public function it_registers_the_built_assets_when_nova_is_served(): void
    {
        event(new ServingNova(Request::create('/nova')));

        $this->assertFileExists(Nova::$scripts['nova-markdown']);
        $this->assertFileExists(Nova::$styles['nova-markdown']);
    }

    #[Test]
    public function it_sends_the_configured_toolbar_and_statusbar(): void
    {
        $field = Markdown::make('Body')->jsonSerialize();

        $this->assertSame('nova-markdown', $field['component']);
        $this->assertSame('body', $field['attribute']);
        $this->assertSame(config('nova-markdown.toolbar'), $field['toolbar']);
        $this->assertContains('italic', $field['toolbar']);
        $this->assertSame(['lines', 'words', 'cursor'], $field['statusbar']);
        $this->assertSame('default', $field['preset']);
        $this->assertFalse($field['shouldShow']);
    }

    #[Test]
    public function it_overrides_toolbar_statusbar_preset_and_expansion(): void
    {
        $field = Markdown::make('Body', 'content')
            ->toolbar(['bold', 'fileManager'])
            ->statusbar([])
            ->preset('commonmark')
            ->alwaysShow()
            ->jsonSerialize();

        $this->assertSame('content', $field['attribute']);
        $this->assertSame(['bold', 'fileManager'], $field['toolbar']);
        $this->assertSame([], $field['statusbar']);
        $this->assertSame('commonmark', $field['preset']);
        $this->assertTrue($field['shouldShow']);
    }

    #[Test]
    public function it_filters_as_text(): void
    {
        $field = Markdown::make('Body');

        $this->assertInstanceOf(TextFilter::class, $field->resolveFilter(NovaRequest::create('/')));
        $this->assertEqualsCanonicalizing(['uniqueKey', 'name', 'attribute'], array_keys($field->serializeForFilter()));
    }
}
