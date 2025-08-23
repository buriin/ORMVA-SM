<!-- Statistiques par Type d'aide -->
@if(isset($data['parType']) && count($data['parType']) > 0)
<div class="section">
    <div class="section-title">Répartition par Type d'aide</div>
    <table class="table">
        <thead>
            <tr>
                <th>Type d'aide</th>
                <th>Montant (MAD)</th>
                <th>Nombre</th>
                <th>Pourcentage</th>
                <th>Montant moyen</th>
            </tr>
        </thead>
        <tbody>
            @php
                $totalMontant = collect($data['parType'])->sum('total');
                $totalNombre = collect($data['parType'])->sum('count');
            @endphp
            @foreach($data['parType'] as $type)
            <tr>
                <td>{{ $type['type_aide'] ?? 'Non défini' }}</td>
                <td class="text-right">{{ number_format($type['total']) }}</td>
                <td class="text-right">{{ number_format($type['count']) }}</td>
                <td class="text-right">
                    {{ $totalMontant > 0 ? round(($type['total'] / $totalMontant) * 100, 1) : 0 }}%
                </td>
                <td class="text-right">
                    {{ $type['count'] > 0 ? number_format($type['total'] / $type['count']) : 0 }}
                </td>
            </tr>
            @endforeach
            <tr style="background-color: #e3f2fd; font-weight: bold;">
                <td>TOTAL</td>
                <td class="text-right">{{ number_format($totalMontant) }}</td>
                <td class="text-right">{{ number_format($totalNombre) }}</td>
                <td class="text-right">100%</td>
                <td class="text-right">
                    {{ $totalNombre > 0 ? number_format($totalMontant / $totalNombre) : 0 }}
                </td>
            </tr>
        </tbody>
    </table>
</div>
@endif

<!-- Détails des subventions -->
@if(isset($data['details']) && count($data['details']) > 0)
<div class="section page-break">
    <div class="section-title">Détails des subventions</div>
    <table class="table">
        <thead>
            <tr>
                <th>Type d'aide</th>
                <th>Montant (MAD)</th>
                <th>Bénéficiaire</th>
                <th>Date d'attribution</th>
                <th>Source de financement</th>
            </tr>
        </thead>
        <tbody>
            @foreach(array_slice($data['details'], 0, 100) as $subvention)
            <tr>
                <td>{{ $subvention['type_aide'] ?? '' }}</td>
                <td class="text-right">{{ number_format($subvention['montant'] ?? 0) }}</td>
                <td>
                    @if($subvention['beneficiaire_type'] === 'eleveur')
                        Éleveur
                    @elseif($subvention['beneficiaire_type'] === 'cooperative')
                        Coopérative
                    @else
                        {{ $subvention['beneficiaire_type'] ?? '' }}
                    @endif
                </td>
                <td>{{ \Carbon\Carbon::parse($subvention['date_attribution'])->format('d/m/Y') }}</td>
                <td>{{ $subvention['source_financement'] ?? '' }}</td>
            </tr>
            @endforeach
            @if(count($data['details']) > 100)
            <tr>
                <td colspan="5" class="text-center" style="background-color: #fff3cd; font-style: italic;">
                    ... et {{ count($data['details']) - 100 }} autres subventions (voir export Excel pour la liste complète)
                </td>
            </tr>
            @endif
        </tbody>
    </table>
</div>
@endif