<!-- Statistiques par Province -->
@if(isset($data['parProvince']) && count($data['parProvince']) > 0)
<div class="section">
    <div class="section-title">Répartition par Province</div>
    <table class="table">
        <thead>
            <tr>
                <th>Province</th>
                <th>Nombre d'éleveurs</th>
                <th>Pourcentage</th>
            </tr>
        </thead>
        <tbody>
            @php
                $total = collect($data['parProvince'])->sum('count');
            @endphp
            @foreach($data['parProvince'] as $province)
            <tr>
                <td>{{ $province['province'] ?? 'Non défini' }}</td>
                <td class="text-right">{{ number_format($province['count']) }}</td>
                <td class="text-right">
                    {{ $total > 0 ? round(($province['count'] / $total) * 100, 1) : 0 }}%
                </td>
            </tr>
            @endforeach
            <tr style="background-color: #e3f2fd; font-weight: bold;">
                <td>TOTAL</td>
                <td class="text-right">{{ number_format($total) }}</td>
                <td class="text-right">100%</td>
            </tr>
        </tbody>
    </table>
</div>
@endif

<!-- Liste détaillée des éleveurs -->
@if(isset($data['details']) && count($data['details']) > 0)
<div class="section page-break">
    <div class="section-title">Liste détaillée des éleveurs</div>
    <table class="table">
        <thead>
            <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Téléphone</th>
                <th>Province</th>
                <th>Commune</th>
                <th>Type d'élevage</th>
                <th>Date d'enregistrement</th>
            </tr>
        </thead>
        <tbody>
            @foreach(array_slice($data['details'], 0, 50) as $eleveur)
            <tr>
                <td>{{ $eleveur['nom'] ?? '' }}</td>
                <td>{{ $eleveur['prenom'] ?? '' }}</td>
                <td>{{ $eleveur['telephone'] ?? '' }}</td>
                <td>{{ $eleveur['province'] ?? '' }}</td>
                <td>{{ $eleveur['commune'] ?? '' }}</td>
                <td>{{ $eleveur['type_elevage'] ?? '' }}</td>
                <td>{{ \Carbon\Carbon::parse($eleveur['date_enregistrement'])->format('d/m/Y') }}</td>
            </tr>
            @endforeach
            @if(count($data['details']) > 50)
            <tr>
                <td colspan="7" class="text-center" style="background-color: #fff3cd; font-style: italic;">
                    ... et {{ count($data['details']) - 50 }} autres éleveurs (voir export Excel pour la liste complète)
                </td>
            </tr>
            @endif
        </tbody>
    </table>
</div>
@endif