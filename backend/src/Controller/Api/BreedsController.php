<?php
declare(strict_types=1);

namespace App\Controller\Api;

class BreedsController extends ApiController
{
    protected array $contain = ['Species'];
    protected array $filterable = ['species_id'];
}
