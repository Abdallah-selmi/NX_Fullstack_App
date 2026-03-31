import { CommonModule } from '@angular/common';
import { Component, Output,  EventEmitter } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './Header.html',
  styleUrl: './Header.css'
})
export class Header {



  //name of the app display in the header
  appName = 'Magasin Administration'
  // Current date formatted in Tunis locale
  currentDate = new Date().toLocaleDateString('tn-TN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });





  // Event emitted when the sidebar toggle button is clicked
  @Output() toggleSidebarEvent = new EventEmitter<void>();
  
  // Method to emit the sidebar toggle event
  toggleSidebar() {
    this.toggleSidebarEvent.emit();
  }
} 

