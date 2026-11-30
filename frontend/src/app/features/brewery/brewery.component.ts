import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-brewery',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './brewery.component.html',
  styleUrl: './brewery.component.css',
})
export class BreweryComponent {}