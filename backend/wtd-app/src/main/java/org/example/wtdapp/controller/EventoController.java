package org.example.wtdapp.controller;

import org.example.wtdapp.entity.Evento;
import org.example.wtdapp.repository.EventoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Month;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Eventos especiales compartidos (Navidad, Año Nuevo, Aniversario, etc.):
 * una sola lista para todos los perfiles, aparte de Tareas/Eventos del
 * calendario normal.
 */
@RestController
@RequestMapping("/eventos")
@CrossOrigin(origins = "*")
public class EventoController {

    @Autowired
    private EventoRepository eventoRepository;

    @GetMapping
    public List<Evento> getAll() {
        return eventoRepository.findAllByOrderByMonthAscDayAscNameAsc();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Evento e) {
        String error = validate(e);
        if (error != null) return ResponseEntity.badRequest().body(Map.of("error", error));
        e.setId(null);
        return ResponseEntity.ok(eventoRepository.save(clean(e)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Evento details) {
        Optional<Evento> existing = eventoRepository.findById(id);
        if (existing.isEmpty()) return ResponseEntity.notFound().build();
        String error = validate(details);
        if (error != null) return ResponseEntity.badRequest().body(Map.of("error", error));

        Evento e = existing.get();
        Evento c = clean(details);
        e.setName(c.getName());
        e.setMonth(c.getMonth());
        e.setDay(c.getDay());
        e.setIcon(c.getIcon());
        e.setNote(c.getNote());
        return ResponseEntity.ok(eventoRepository.save(e));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        eventoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    /** Nombre obligatorio, mes 1-12 y un día que exista en ese mes. */
    private String validate(Evento e) {
        if (e.getName() == null || e.getName().isBlank()) return "Falta el nombre";
        if (e.getMonth() == null || e.getMonth() < 1 || e.getMonth() > 12) return "Mes inválido";
        if (e.getDay() == null || e.getDay() < 1 || e.getDay() > Month.of(e.getMonth()).maxLength()) return "Día inválido";
        return null;
    }

    private Evento clean(Evento e) {
        Evento c = new Evento();
        c.setName(e.getName().trim());
        c.setMonth(e.getMonth());
        c.setDay(e.getDay());
        c.setIcon(e.getIcon() == null || e.getIcon().isBlank() ? "⭐" : e.getIcon().trim());
        c.setNote(e.getNote() == null || e.getNote().isBlank() ? null : e.getNote().trim());
        return c;
    }
}
