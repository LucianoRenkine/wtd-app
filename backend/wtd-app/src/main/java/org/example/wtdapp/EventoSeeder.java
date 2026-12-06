package org.example.wtdapp;

import org.example.wtdapp.entity.Evento;
import org.example.wtdapp.repository.EventoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Garantiza que exista el evento "Aniversario" (21/12), migrado de la
 *  tarea manual que había antes. */
@Component
public class EventoSeeder implements CommandLineRunner {

    private final EventoRepository eventoRepository;

    public EventoSeeder(EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
    }

    @Override
    public void run(String... args) {
        if (eventoRepository.existsByName("Aniversario")) return;
        Evento e = new Evento();
        e.setName("Aniversario");
        e.setMonth(12);
        e.setDay(21);
        e.setIcon("💕");
        eventoRepository.save(e);
    }
}
