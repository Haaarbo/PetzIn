<?php
declare(strict_types=1);

use Cake\Routing\Route\DashedRoute;
use Cake\Routing\RouteBuilder;

return function (RouteBuilder $routes): void {
    $routes->setRouteClass(DashedRoute::class);

    $routes->scope('/', function (RouteBuilder $builder): void {
        $builder->connect('/', ['controller' => 'Pages', 'action' => 'display', 'home']);
        $builder->connect('/pages/*', 'Pages::display');
        $builder->fallbacks();
    });

    $routes->prefix('Api', ['path' => '/api'], function (RouteBuilder $api): void {
        $api->connect('/kennels/available', ['controller' => 'Kennels', 'action' => 'available', '_method' => 'GET']);
        $api->connect(
            '/pets/{id}/reservations',
            ['controller' => 'Pets', 'action' => 'reservations', '_method' => 'GET'],
            ['id' => '[0-9]+', 'pass' => ['id']],
        );

        $api->connect(
            '/reservations/{id}/cancel',
            ['controller' => 'Reservations', 'action' => 'cancel', '_method' => 'POST'],
            ['id' => '[0-9]+', 'pass' => ['id']],
        );

        foreach (['Owners', 'Phones', 'Species', 'Breeds', 'Pets', 'Kennels', 'Reservations'] as $resource) {
            $api->resources($resource);
        }
    });
};
