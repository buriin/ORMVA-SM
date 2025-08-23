<?php

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie', 'auth/*'], // ajoute ici 'auth/*' si nécessaire

    'allowed_methods' => ['*'],

    'allowed_origins' => ['http://localhost:3000'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true, // important pour authentification avec cookies

];
