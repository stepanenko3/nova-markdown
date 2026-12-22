<?php

namespace Stepanenko3\NovaMarkdown;

use Illuminate\Support\Arr;
use Laravel\Nova\Contracts\FilterableField;
use Laravel\Nova\Fields\Expandable;
use Laravel\Nova\Fields\Field;
use Laravel\Nova\Fields\FieldFilterable;
use Laravel\Nova\Fields\Filters\Filter;
use Laravel\Nova\Fields\Filters\TextFilter;
use Laravel\Nova\Http\Requests\NovaRequest;

class Markdown extends Field implements FilterableField
{
    use Expandable;
    use FieldFilterable;

    /**
     * The field's component.
     *
     * @var string
     */
    public $component = 'nova-markdown';

    /**
     * Indicates if the element should be shown on the index view.
     *
     * @var bool
     */
    public $showOnIndex = false;

    /**
     * Indicates the preset the field should use.
     *
     * @var array<string, mixed>|string
     */
    public $preset = 'default';

    /**
     * Create a new field.
     *
     * @param null|callable|\Closure|object|string $attribute
     * @param null|(callable(mixed, mixed, ?string):(mixed)) $resolveCallback
     */
    public function __construct(
        string $name,
        mixed $attribute = null,
        ?callable $resolveCallback = null,
    ) {
        parent::__construct(
            name: $name,
            attribute: $attribute,
            resolveCallback: $resolveCallback,
        );

        $this->withMeta([
            'toolbar' => config('nova-markdown.toolbar'),
            'statusbar' => config('nova-markdown.statusbar'),
        ]);
    }

    public function toolbar(array $array): static
    {
        $this->withMeta([
            'toolbar' => $array,
        ]);

        return $this;
    }

    public function statusbar(array $array): static
    {
        $this->withMeta([
            'statusbar' => $array,
        ]);

        return $this;
    }

    /**
     * Define the preset the field should use. Can be "commonmark", "zero", and "default".
     *
     * @param array<string, mixed>|string $preset
     *
     * @return $this
     */
    public function preset(string | array $preset): static
    {
        $this->preset = $preset;

        return $this;
    }

    /**
     * Prepare the field for JSON serialization.
     */
    public function serializeForFilter(): array
    {
        return transform($this->jsonSerialize(), fn ($field) => Arr::only($field, [
            'uniqueKey',
            'name',
            'attribute',
        ]));
    }

    /**
     * Prepare the element for JSON serialization.
     *
     * @return array<string, mixed>
     */
    public function jsonSerialize(): array
    {
        return array_merge(parent::jsonSerialize(), [
            'shouldShow' => $this->shouldBeExpanded(),
            'preset' => $this->preset,
        ]);
    }

    /**
     * Make the field filter.
     */
    protected function makeFilter(NovaRequest $request): Filter
    {
        return new TextFilter($this);
    }
}
