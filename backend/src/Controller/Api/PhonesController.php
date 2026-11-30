<?php
declare(strict_types=1);

namespace App\Controller\Api;

class PhonesController extends ApiController
{
    protected array $contain = ['Owners'];
    protected array $filterable = ['owners_id'];
}
