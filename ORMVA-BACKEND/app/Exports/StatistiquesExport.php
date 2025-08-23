<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;

class StatistiquesExport implements WithMultipleSheets
{
    protected $data;
    protected $reportType;

    public function __construct($data, $reportType)
    {
        $this->data = $data;
        $this->reportType = $reportType;
    }

    public function sheets(): array
    {
        $sheets = [];

        // Feuille de résumé
        $sheets[] = new StatistiquesSummarySheet($this->data, $this->reportType);

        // Feuilles spécifiques selon le type de rapport
        switch ($this->reportType) {
            case 'eleveurs':
                if (!empty($this->data['details'])) {
                    $sheets[] = new EleveursDetailsSheet($this->data['details']);
                }
                if (!empty($this->data['parProvince'])) {
                    $sheets[] = new ProvinceStatsSheet($this->data['parProvince'], 'Éleveurs par Province');
                }
                break;

            case 'cheptel':
                if (!empty($this->data['details'])) {
                    $sheets[] = new CheptelDetailsSheet($this->data['details']);
                }
                if (!empty($this->data['parEspece'])) {
                    $sheets[] = new EspeceStatsSheet($this->data['parEspece']);
                }
                break;

            case 'cooperatives':
                if (!empty($this->data['details'])) {
                    $sheets[] = new CooperativesDetailsSheet($this->data['details']);
                }
                if (!empty($this->data['parProvince'])) {
                    $sheets[] = new ProvinceStatsSheet($this->data['parProvince'], 'Coopératives par Province');
                }
                break;

            case 'subventions':
                if (!empty($this->data['details'])) {
                    $sheets[] = new SubventionsDetailsSheet($this->data['details']);
                }
                if (!empty($this->data['parType'])) {
                    $sheets[] = new TypeAideStatsSheet($this->data['parType']);
                }
                break;

            case 'overview':
                if (!empty($this->data['evolution'])) {
                    $sheets[] = new EvolutionSheet($this->data['evolution']);
                }
                break;
        }

        return $sheets;
    }
}

/**
 * Feuille de résumé
 */
class StatistiquesSummarySheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $data;
    protected $reportType;

    public function __construct($data, $reportType)
    {
        $this->data = $data;
        $this->reportType = $reportType;
    }

    public function array(): array
    {
        $rows = [];
        
        // Titre du rapport
        $rows[] = [$this->data['title'], '', '', ''];
        $rows[] = ['Généré le:', now()->format('d/m/Y H:i'), '', ''];
        $rows[] = ['', '', '', ''];

        // Résumé
        $rows[] = ['RÉSUMÉ', '', '', ''];
        
        if (isset($this->data['summary'])) {
            foreach ($this->data['summary'] as $key => $value) {
                $label = $this->formatLabel($key);
                $formattedValue = is_numeric($value) ? number_format($value) : $value;
                $rows[] = [$label, $formattedValue, '', ''];
            }
        }

        return $rows;
    }

    public function headings(): array
    {
        return ['Indicateur', 'Valeur', '', ''];
    }

    public function title(): string
    {
        return 'Résumé';
    }

    public function styles(Worksheet $sheet): array
   {
        return [
            1 => [
                'font' => [
                'bold' => true, 
                'size' => 16,
                'color' => ['rgb' => 'FFFFFF']
                ],
                'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '4F81BD']
                ]
            ],
            4 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'D9E2F3']
                ]
            ],
        ];
   }

    private function formatLabel($key)
    {
        $labels = [
            'total' => 'Total',
            'total_animaux' => 'Total Animaux',
            'total_montant' => 'Montant Total (MAD)',
            'nouveaux_ce_mois' => 'Nouveaux ce mois',
            'especes_differentes' => 'Espèces différentes',
            'nb_subventions' => 'Nombre de subventions',
            'eleveurs' => 'Éleveurs',
            'animaux' => 'Animaux',
            'cooperatives' => 'Coopératives',
            'subventions' => 'Subventions (MAD)',
        ];

        return $labels[$key] ?? ucfirst(str_replace('_', ' ', $key));
    }
}

/**
 * Feuille détails éleveurs
 */
class EleveursDetailsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $details;

    public function __construct($details)
    {
        $this->details = $details;
    }

    public function array(): array
    {
        return $this->details;
    }

    public function headings(): array
    {
        return [
            'Nom',
            'Prénom', 
            'Téléphone',
            'Province',
            'Commune',
            'Date d\'enregistrement',
            'Type d\'élevage'
        ];
    }

    public function title(): string
    {
        return 'Détails Éleveurs';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille détails cheptel
 */
class CheptelDetailsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $details;

    public function __construct($details)
    {
        $this->details = array_map(function($item) {
            return [
                $item['espece'] ?? '',
                $item['race'] ?? '',
                $item['nombre'] ?? 0,
                $item['eleveur']['nom'] ?? '' . ' ' . ($item['eleveur']['prenom'] ?? ''),
                $item['date_enregistrement'] ?? ''
            ];
        }, $details);
    }

    public function array(): array
    {
        return $this->details;
    }

    public function headings(): array
    {
        return [
            'Espèce',
            'Race',
            'Nombre',
            'Éleveur',
            'Date d\'enregistrement'
        ];
    }

    public function title(): string
    {
        return 'Détails Cheptel';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille détails coopératives
 */
class CooperativesDetailsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $details;

    public function __construct($details)
    {
        $this->details = $details;
    }

    public function array(): array
    {
        return $this->details;
    }

    public function headings(): array
    {
        return [
            'Nom',
            'Type',
            'Secteur d\'activité',
            'Province',
            'Date de création',
            'Nombre de membres'
        ];
    }

    public function title(): string
    {
        return 'Détails Coopératives';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille détails subventions
 */
class SubventionsDetailsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $details;

    public function __construct($details)
    {
        $this->details = array_map(function($item) {
            return [
                $item['type_aide'] ?? '',
                number_format($item['montant'] ?? 0),
                $item['beneficiaire_type'] ?? '',
                $item['date_attribution'] ?? '',
                $item['source_financement'] ?? ''
            ];
        }, $details);
    }

    public function array(): array
    {
        return $this->details;
    }

    public function headings(): array
    {
        return [
            'Type d\'aide',
            'Montant (MAD)',
            'Type de bénéficiaire',
            'Date d\'attribution',
            'Source de financement'
        ];
    }

    public function title(): string
    {
        return 'Détails Subventions';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille statistiques par province
 */
class ProvinceStatsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $data;
    protected $sheetTitle;

    public function __construct($data, $sheetTitle = 'Stats par Province')
    {
        $this->data = array_map(function($item) {
            return [
                $item['province'] ?? '',
                $item['count'] ?? 0
            ];
        }, $data);
        $this->sheetTitle = $sheetTitle;
    }

    public function array(): array
    {
        return $this->data;
    }

    public function headings(): array
    {
        return ['Province', 'Nombre'];
    }

    public function title(): string
    {
        return $this->sheetTitle;
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille statistiques par espèce
 */
class EspeceStatsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $data;

    public function __construct($data)
    {
        $this->data = array_map(function($item) {
            return [
                $item['espece'] ?? '',
                $item['total'] ?? 0
            ];
        }, $data);
    }

    public function array(): array
    {
        return $this->data;
    }

    public function headings(): array
    {
        return ['Espèce', 'Total'];
    }

    public function title(): string
    {
        return 'Stats par Espèce';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille statistiques par type d'aide
 */
class TypeAideStatsSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $data;

    public function __construct($data)
    {
        $this->data = array_map(function($item) {
            return [
                $item['type_aide'] ?? '',
                number_format($item['total'] ?? 0),
                $item['count'] ?? 0
            ];
        }, $data);
    }

    public function array(): array
    {
        return $this->data;
    }

    public function headings(): array
    {
        return ['Type d\'aide', 'Montant Total (MAD)', 'Nombre'];
    }

    public function title(): string
    {
        return 'Stats par Type d\'aide';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}

/**
 * Feuille d'évolution
 */
class EvolutionSheet implements FromArray, WithHeadings, WithStyles, WithTitle
{
    protected $data;

    public function __construct($data)
    {
        $this->data = array_map(function($item) {
            return [
                $item['name'] ?? '',
                $item['value'] ?? 0
            ];
        }, $data);
    }

    public function array(): array
    {
        return $this->data;
    }

    public function headings(): array
    {
        return ['Période', 'Nombre'];
    }

    public function title(): string
    {
        return 'Évolution';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D9E2F3']
                ]
            ]
        ];
    }
}