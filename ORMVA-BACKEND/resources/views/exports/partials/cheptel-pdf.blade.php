<!-- Statistiques par Espèce -->
@if(isset($data['parEspece']) && count($data['parEspece']) > 0)
<div class="section">
    <div class="section-title">Répartition par Espèce</div>
    <table class="table">
        <thead>
            <tr>
                <th>Espèce</th>
                <th>Nombre d'animaux</th>
                <th>Pourcentage</th>
            </tr>
        </thead>
        <tbody>
            @php
                $totalAnimaux = collect($data['parEspece'])->sum('total');
            @endphp
            @foreach($data['parEspece'] as $espece)
            <tr>
                <td>{{ $espece['espece'] ?? 'Non défini' }}</td>
                <td class="text-right">{{ number_format($espece['total']) }}</td>
                <td class="text-right">
                    {{ $totalAnimaux > 0 ? round(($espece['total'] / $totalAnimaux) * 100, 1) : 0 }}%
                </td>
            </tr>
            @endforeach
            <tr style="background-color: #e3f2fd; font-weight: bold;">
                <td>TOTAL</td>
                <td class="text-right">{{ number_format($totalAnimaux) }}</td>
                <td class="text-right">100%</td>
            </tr>
        </tbody>
    </table>
</div>
@endif

<!-- Détails du cheptel -->
@if(isset($data['details']) && count($data['details']) > 0)
<div class="section page-break">
    <div class="section-title">Détails du cheptel par éleveur</div>
    <table class="table">
        <thead>
            <tr>
                <th>Espèce</th>
                <th>Race</th>
                <th>Nombre</th>
                <th>Éleveur</th>
                <th>Date d'enregistrement</th>
            </tr>
        </thead>
        <tbody>
            @foreach(array_slice($data['details'], 0, 100) as $animal)
            <tr>
                <td>{{ $animal['espece'] ?? '' }}</td>
                <td>{{ $animal['race'] ?? '' }}</td>
                <td class="text-right">{{ number_format($animal['nombre'] ?? 0) }}</td>
                <td>
                    @if(isset($animal['eleveur']))
                        {{ $animal['eleveur']['nom'] ?? '' }} {{ $animal['eleveur']['prenom'] ?? '' }}
                    @endif
                </td>
                <td>{{ \Carbon\Carbon::parse($animal['date_enregistrement'])->format('d/m/Y') }}</td>
            </tr>
            @endforeach
            @if(count($data['details']) > 100)
            <tr>
                <td colspan="5" class="text-center" style="background-color: #fff3cd; font-style: italic;">
                    ... et {{ count($data['details']) - 100 }} autres enregistrements (voir export Excel pour la liste complète)
                </td>
            </tr>
            @endif
        </tbody>
    </table>
</div>
@endif