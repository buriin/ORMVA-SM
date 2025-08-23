<?php

return [
    'show_warnings' => false,
    'public_path' => null,
    'convert_entities' => true,
    'options' => [
        "font_family" => "DejaVu Sans",
        "font_size" => 12,
        "paper_size" => "a4",
        "orientation" => "portrait",
        "enable_php" => false,
        "enable_javascript" => true,
        "enable_remote" => true,
        "enable_css_float" => false,
        "enable_html5_parser" => false,
        "font_cache" => storage_path('fonts/'),
        "temp_dir" => sys_get_temp_dir(),
        "chroot" => realpath(base_path()),
        "enable_font_subsetting" => false,
        "pdf_backend" => "CPDF",
        "default_media_type" => "screen",
        "default_paper_size" => "a4",
        "default_font" => "serif",
        "dpi" => 96,
        "font_height_ratio" => 1.1,
        "is_php_enabled" => false,
    ],
];