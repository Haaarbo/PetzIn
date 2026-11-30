<?php
declare(strict_types=1);

namespace App\Controller\Api;

class SpeciesController extends ApiController
{
    protected array $contain = ['Breeds'];
}
