<?php

namespace Laravel\Nova\Fields;

use JsonSerializable;

/** Test-only stand-in: the constructor, meta and serialization of Nova's Field. */
abstract class Field implements JsonSerializable
{
    public $component;

    public $name;

    public $attribute;

    public $resolveCallback;

    public $showOnIndex = true;

    public $meta = [];

    public function __construct($name, $attribute = null, ?callable $resolveCallback = null)
    {
        $this->name = $name;
        $this->attribute = $attribute ?? str_replace(' ', '_', strtolower($name));
        $this->resolveCallback = $resolveCallback;
    }

    public static function make(...$arguments): static
    {
        return new static(...$arguments);
    }

    public function withMeta(array $meta): static
    {
        $this->meta = array_merge($this->meta, $meta);

        return $this;
    }

    public function jsonSerialize(): array
    {
        return array_merge([
            'component' => $this->component,
            'name' => $this->name,
            'attribute' => $this->attribute,
            'uniqueKey' => $this->attribute . '-default-' . $this->component,
        ], $this->meta);
    }
}
