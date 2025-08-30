<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Fabric;

class FabricSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $fabrics = [
            [
                "name" => "Velvet",
                "tags" => ["Shiny", "Smooth", "Formal"],
                "description" => "A shiny and smooth fabric made from silk, rayon, and synthetic fibers. Silk velvet is a popular and expensive type.",
                "image_url" => "https://dummyimage.com/300x200/8B4513/FFFFFF.png&text=Velvet"
            ],
            [
                "name" => "Jersey",
                "tags" => ["Stretchable", "Soft", "Comfortable"],
                "description" => "A knitted, stretchable, and soft-to-the-touch fabric created from materials like cotton and polyester.",
                "image_url" => "https://dummyimage.com/300x200/4682B4/FFFFFF.png&text=Jersey"
            ],
            [
                "name" => "Silk",
                "tags" => ["Smooth", "Slippery", "Elegant"],
                "description" => "A natural protein fiber that is smooth and gives a royal and elegant look to clothing. Mulberry silk is the highest quality.",
                "image_url" => "https://dummyimage.com/300x200/FFD700/000000.png&text=Silk"
            ],
            [
                "name" => "Wool",
                "tags" => ["Natural", "Warm", "Fire-resistant"],
                "description" => "A natural fabric derived from sheep's fleece. It holds heat well, making it ideal for winter wear.",
                "image_url" => "https://dummyimage.com/300x200/8B4513/FFFFFF.png&text=Wool"
            ],
            [
                "name" => "Denim",
                "tags" => ["Durable", "Cotton", "Twill Weave"],
                "description" => "A durable, all-cotton fabric with a twill weave, commonly used for jackets and jeans.",
                "image_url" => "https://dummyimage.com/300x200/4169E1/FFFFFF.png&text=Denim"
            ],
            [
                "name" => "Satin",
                "tags" => ["Tightly Woven", "Shiny", "Durable"],
                "description" => "A tightly woven, durable, and shiny fabric, popular for home decor and apparel.",
                "image_url" => "https://dummyimage.com/300x200/FF69B4/FFFFFF.png&text=Satin"
            ],
            [
                "name" => "Baize",
                "tags" => ["Woven", "Strong", "Industrial"],
                "description" => "A woven, synthetic, and strong fabric made from wool. Used for industrial and decorative purposes.",
                "image_url" => "https://dummyimage.com/300x200/228B22/FFFFFF.png&text=Baize"
            ],
            [
                "name" => "Charmeuse",
                "tags" => ["Shiny", "Lightweight", "Drapery"],
                "description" => "Woven from a satin weave, this heavyweight fabric is shiny on the front and dull on the back.",
                "image_url" => "https://dummyimage.com/300x200/DDA0DD/000000.png&text=Charmeuse"
            ],
            [
                "name" => "Cheviot",
                "tags" => ["Wool", "Soft", "Flexible"],
                "description" => "A mid-weight woolen fabric that is glossy, bright, soft, and flexible, used for sweaters and jackets.",
                "image_url" => "https://dummyimage.com/300x200/A0522D/FFFFFF.png&text=Cheviot"
            ],
            [
                "name" => "Dimity",
                "tags" => ["Strong", "Lightweight", "Striped"],
                "description" => "A strong, lightweight fabric textured with cotton yarn, known for its unique stripes.",
                "image_url" => "https://dummyimage.com/300x200/F0E68C/000000.png&text=Dimity"
            ]
        ];

        foreach ($fabrics as $fabricData) {
            Fabric::updateOrCreate(
                ['name' => $fabricData['name']],
                [
                    'description' => $fabricData['description'],
                    'image_url' => $fabricData['image_url'],
                    'tags' => $fabricData['tags'],
                    'is_active' => true
                ]
            );
        }
    }
}
