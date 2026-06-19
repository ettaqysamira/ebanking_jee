import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Message {
  sender: 'user' | 'bot';
  text: string;
  time: Date;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  isOpen = false;
  unread = true;
  userInput = '';
  isTyping = false;
  messages: Message[] = [
    {
      sender: 'bot',
      text: 'Hello! I am your AI Banking Assistant. How can I help you today?',
      time: new Date()
    }
  ];

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.unread = false;
      this.scrollToBottom();
    }
  }

  sendMessage(): void {
    if (!this.userInput.trim()) return;

    const userText = this.userInput;
    this.messages.push({
      sender: 'user',
      text: userText,
      time: new Date()
    });
    this.userInput = '';
    this.isTyping = true;
    this.scrollToBottom();

    // Call chatbot endpoint (running on chatbot-telegram port 8087)
    this.http.get('http://localhost:8087/chat', {
      params: { query: userText },
      responseType: 'text'
    }).subscribe({
      next: (response) => {
        this.isTyping = false;
        this.messages.push({
          sender: 'bot',
          text: response || "I'm sorry, I didn't get that.",
          time: new Date()
        });
        this.scrollToBottom();
      },
      error: (err) => {
        this.isTyping = false;
        this.messages.push({
          sender: 'bot',
          text: 'Sorry, I am having trouble connecting to the AI brain. Please try again later.',
          time: new Date()
        });
        this.scrollToBottom();
        console.error(err);
      }
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
      } catch (err) {}
    }, 50);
  }
}
