<?php

namespace Tests\Feature;

use App\Models\Fabric;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class FabricControllerTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    public function test_index_returns_all_active_fabrics(): void
    {
        // Create active and inactive fabrics
        $activeFabrics = Fabric::factory()->count(5)->create(['is_active' => true]);
        $inactiveFabrics = Fabric::factory()->count(2)->create(['is_active' => false]);

        $response = $this->getJson('/api/fabrics');

        $response->assertStatus(200)
            ->assertJsonCount(5);

        // Verify only active fabrics are returned
        $returnedIds = collect($response->json())->pluck('id')->toArray();
        $expectedIds = $activeFabrics->pluck('id')->toArray();
        
        $this->assertEquals(sort($expectedIds), sort($returnedIds));
    }

    public function test_index_is_publicly_accessible(): void
    {
        Fabric::factory()->count(3)->create(['is_active' => true]);

        $response = $this->getJson('/api/fabrics');
        $response->assertStatus(200);
    }

    public function test_index_orders_fabrics_by_name(): void
    {
        $silkFabric = Fabric::factory()->create(['name' => 'Silk', 'is_active' => true]);
        $cottonFabric = Fabric::factory()->create(['name' => 'Cotton', 'is_active' => true]);
        $velvetFabric = Fabric::factory()->create(['name' => 'Velvet', 'is_active' => true]);

        $response = $this->getJson('/api/fabrics');

        $response->assertStatus(200);
        
        $names = collect($response->json())->pluck('name')->toArray();
        $this->assertEquals(['Cotton', 'Silk', 'Velvet'], $names);
    }

    public function test_index_searches_by_name(): void
    {
        $silk = Fabric::factory()->create(['name' => 'Silk', 'is_active' => true]);
        $cotton = Fabric::factory()->create(['name' => 'Cotton', 'is_active' => true]);
        $velvet = Fabric::factory()->create(['name' => 'Velvet', 'is_active' => true]);

        $response = $this->getJson('/api/fabrics?search=silk');

        $response->assertStatus(200)
            ->assertJsonCount(1);
        
        $this->assertEquals('Silk', $response->json()[0]['name']);
    }

    public function test_index_searches_by_description(): void
    {
        $fabric1 = Fabric::factory()->create([
            'name' => 'Cotton',
            'description' => 'A soft and comfortable fabric made from natural fibers',
            'is_active' => true
        ]);
        
        $fabric2 = Fabric::factory()->create([
            'name' => 'Silk',
            'description' => 'A smooth and elegant fabric',
            'is_active' => true
        ]);

        $response = $this->getJson('/api/fabrics?search=comfortable');

        $response->assertStatus(200)
            ->assertJsonCount(1);
        
        $this->assertEquals('Cotton', $response->json()[0]['name']);
    }

    public function test_index_searches_by_tags(): void
    {
        $fabric1 = Fabric::factory()->create([
            'name' => 'Silk',
            'tags' => ['Smooth', 'Elegant', 'Luxurious'],
            'is_active' => true
        ]);
        
        $fabric2 = Fabric::factory()->create([
            'name' => 'Cotton',
            'tags' => ['Soft', 'Comfortable', 'Natural'],
            'is_active' => true
        ]);

        $response = $this->getJson('/api/fabrics?search=Smooth');

        $response->assertStatus(200)
            ->assertJsonCount(1);
        
        $this->assertEquals('Silk', $response->json()[0]['name']);
    }

    public function test_index_filters_by_single_tag(): void
    {
        $fabric1 = Fabric::factory()->create([
            'name' => 'Silk',
            'tags' => ['Smooth', 'Elegant'],
            'is_active' => true
        ]);
        
        $fabric2 = Fabric::factory()->create([
            'name' => 'Cotton',
            'tags' => ['Soft', 'Comfortable'],
            'is_active' => true
        ]);
        
        $fabric3 = Fabric::factory()->create([
            'name' => 'Velvet',
            'tags' => ['Smooth', 'Luxurious'],
            'is_active' => true
        ]);

        $response = $this->getJson('/api/fabrics?tags=Smooth');

        $response->assertStatus(200)
            ->assertJsonCount(2);
        
        $names = collect($response->json())->pluck('name')->toArray();
        $this->assertContains('Silk', $names);
        $this->assertContains('Velvet', $names);
    }

    public function test_index_filters_by_multiple_tags(): void
    {
        $fabric1 = Fabric::factory()->create([
            'name' => 'Silk',
            'tags' => ['Smooth', 'Elegant'],
            'is_active' => true
        ]);
        
        $fabric2 = Fabric::factory()->create([
            'name' => 'Cotton',
            'tags' => ['Soft', 'Comfortable'],
            'is_active' => true
        ]);
        
        $fabric3 = Fabric::factory()->create([
            'name' => 'Premium Silk',
            'tags' => ['Smooth', 'Elegant', 'Luxurious'],
            'is_active' => true
        ]);

        $response = $this->getJson('/api/fabrics?tags[]=Smooth&tags[]=Elegant');

        $response->assertStatus(200)
            ->assertJsonCount(2);
        
        $names = collect($response->json())->pluck('name')->toArray();
        $this->assertContains('Silk', $names);
        $this->assertContains('Premium Silk', $names);
    }

    public function test_index_combines_search_and_tag_filters(): void
    {
        $fabric1 = Fabric::factory()->create([
            'name' => 'Silk Premium',
            'description' => 'High quality silk fabric',
            'tags' => ['Smooth', 'Elegant'],
            'is_active' => true
        ]);
        
        $fabric2 = Fabric::factory()->create([
            'name' => 'Cotton Premium',
            'description' => 'High quality cotton fabric',
            'tags' => ['Soft', 'Comfortable'],
            'is_active' => true
        ]);
        
        $fabric3 = Fabric::factory()->create([
            'name' => 'Basic Silk',
            'description' => 'Standard silk fabric',
            'tags' => ['Smooth'],
            'is_active' => true
        ]);

        $response = $this->getJson('/api/fabrics?search=Premium&tags=Smooth');

        $response->assertStatus(200)
            ->assertJsonCount(1);
        
        $this->assertEquals('Silk Premium', $response->json()[0]['name']);
    }

    public function test_show_returns_specific_fabric(): void
    {
        $fabric = Fabric::factory()->create(['is_active' => true]);

        $response = $this->getJson("/api/fabrics/{$fabric->id}");

        $response->assertStatus(200)
            ->assertJsonPath('id', $fabric->id)
            ->assertJsonPath('name', $fabric->name)
            ->assertJsonPath('description', $fabric->description);
    }

    public function test_show_is_publicly_accessible(): void
    {
        $fabric = Fabric::factory()->create(['is_active' => true]);

        $response = $this->getJson("/api/fabrics/{$fabric->id}");
        $response->assertStatus(200);
    }

    public function test_show_returns_404_for_inactive_fabric(): void
    {
        $fabric = Fabric::factory()->create(['is_active' => false]);

        $response = $this->getJson("/api/fabrics/{$fabric->id}");

        $response->assertStatus(404);
    }

    public function test_show_returns_404_for_nonexistent_fabric(): void
    {
        $response = $this->getJson('/api/fabrics/99999');

        $response->assertStatus(404);
    }

    public function test_index_returns_empty_array_when_no_fabrics_match(): void
    {
        Fabric::factory()->count(3)->create(['is_active' => true]);

        $response = $this->getJson('/api/fabrics?search=nonexistent');

        $response->assertStatus(200)
            ->assertJsonCount(0);
    }

    public function test_index_returns_proper_json_structure(): void
    {
        $fabric = Fabric::factory()->create([
            'name' => 'Test Fabric',
            'description' => 'Test description',
            'image_url' => 'https://example.com/image.jpg',
            'tags' => ['Tag1', 'Tag2'],
            'is_active' => true
        ]);

        $response = $this->getJson('/api/fabrics');

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => [
                    'id',
                    'name',
                    'description',
                    'image_url',
                    'tags',
                    'is_active',
                    'created_at',
                    'updated_at'
                ]
            ]);
    }

    public function test_show_returns_proper_json_structure(): void
    {
        $fabric = Fabric::factory()->create(['is_active' => true]);

        $response = $this->getJson("/api/fabrics/{$fabric->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'id',
                'name',
                'description',
                'image_url',
                'tags',
                'is_active',
                'created_at',
                'updated_at'
            ]);
    }
}
