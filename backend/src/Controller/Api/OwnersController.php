<?php
declare(strict_types=1);

namespace App\Controller\Api;

class OwnersController extends ApiController
{
    protected array $contain = ['Phones', 'Pets'];
}
