$(function () {
    // --------------------------------------------------
    // 1. Circuit state and component definitions
    // --------------------------------------------------
    let components = [];
    let connections = [];
    let nextComponentId = 1;
    let selectedOutput = null;
    let selectedComponent = null;
    let dragState = null;

    const $workspace = $('#workspace');

    const componentDefinitions = {
        switch: { inputs: 0, outputs: 1 },
        led:    { inputs: 1, outputs: 0 },
        AND:    { inputs: 2, outputs: 1 },
        OR:     { inputs: 2, outputs: 1 },
        XOR:    { inputs: 2, outputs: 1 },
        NOT:    { inputs: 1, outputs: 1 },
        XNOR:   { inputs: 2, outputs: 1 },
        NAND:   { inputs: 2, outputs: 1 },
        NOR:    { inputs: 2, outputs: 1 }
    };

    const connectionColors = [
        '#e05252', '#2588d8', '#20a66a', '#9b59b6',
        '#e58a26', '#159caa', '#d14f9a', '#74849b'
    ];

    // --------------------------------------------------
    // 2. Small helper functions
    // --------------------------------------------------
    function showMessage(message) {
        $('#toast').text(message).addClass('show');
        setTimeout(function () {
            $('#toast').removeClass('show');
        }, 1800);
    }

    function getComponent(componentId) {
        return components.find(function (component) {
            return component.id === componentId;
        });
    }

    function getConnectionColor(componentId) {
        return connectionColors[(componentId - 1) % connectionColors.length];
    }

    function getComponentPosition(component, index) {
        return {
            x: component.x ?? (100 + (index % 3) * 185),
            y: component.y ?? (90 + Math.floor(index / 3) * 125)
        };
    }

    // --------------------------------------------------
    // 3. Add and draw components
    // --------------------------------------------------
    function addComponent(type) {
        const position = getComponentPosition({}, components.length);

        components.push({
            id: nextComponentId++,
            type: type,
            x: position.x,
            y: position.y,
            value: 0,
            result: 0
        });

        renderCircuit();
        updateStatus();
        showMessage(type + ' added');
    }

    function createPinMarkup(side, pinCount, componentId) {
        let markup = '<div class="pin-column ' + side + '">';

        for (let pinIndex = 0; pinIndex < pinCount; pinIndex++) {
            const connection = side === 'right'
                ? connections.find(function (item) {
                    return item.from === componentId;
                })
                : connections.find(function (item) {
                    return item.to === componentId && item.input === pinIndex;
                });

            const color = connection
                ? getConnectionColor(connection.from)
                : '';

            const pinStyle = color
                ? ' style="--pin-color:' + color + ';border-color:' + color + ';background:' + color + '"'
                : '';

            const pinClass = side === 'right' ? 'output' : 'input';
            const connectedClass = color ? ' connected' : '';

            markup += '<span class="pin ' + pinClass + connectedClass + '"' +
                pinStyle +
                ' data-node="' + componentId + '"' +
                ' data-pin="' + pinIndex + '"' +
                ' data-side="' + side + '"></span>';
        }

        return markup + '</div>';
    }

    function createComponentContent(component) {
        if (component.type === 'switch') {
            return '<button class="switch-toggle" data-toggle="' + component.id + '">' +
                component.value + '</button>';
        }

        if (component.type === 'led') {
            const ledState = component.result ? 'on' : 'off';
            const ledLabel = component.result ? 'ON' : 'OFF';

            return '<div>' +
                '<div class="led-bulb ' + ledState + '"></div>' +
                '<span>LED ' + ledLabel + '</span>' +
            '</div>';
        }

        return '<div>' + component.type +
            '<span class="value">' + component.result + '</span>' +
        '</div>';
    }

    function renderComponent(component) {
        const definition = componentDefinitions[component.type];
        const $element = $('<div class="node"></div>')
            .addClass(component.type.toLowerCase())
            .attr('data-id', component.id)
            .toggleClass('selected', selectedComponent === component.id)
            .css({ left: component.x, top: component.y });

        const header =
            '<div class="node-head">' +
                '<b>' + component.type + '</b>' +
                '<span class="component-id">#' + component.id + '</span>' +
            '</div>';

        const body =
            '<div class="node-body">' +
                createPinMarkup('left', definition.inputs, component.id) +
                '<div class="node-center">' + createComponentContent(component) + '</div>' +
                createPinMarkup('right', definition.outputs, component.id) +
            '</div>';

        $element.html(header + body);
        $workspace.append($element);
    }

    function renderCircuit() {
        $('.node').remove();
        $('#empty').toggle(components.length === 0);

        components.forEach(renderComponent);
        drawConnections();
    }

    // --------------------------------------------------
    // 4. Connection drawing and pin positions
    // --------------------------------------------------
    function getPinPosition(componentId, side, pinIndex) {
        const component = getComponent(componentId);
        if (!component) return null;

        const $pin = $('.node[data-id="' + componentId + '"]')
            .find('.pin[data-side="' + side + '"][data-pin="' + pinIndex + '"]');

        if (!$pin.length) return null;

        const pinPosition = $pin.position();

        return {
            x: component.x + pinPosition.left + 6,
            y: component.y + 30 + pinPosition.top + 6
        };
    }

    function drawConnections() {
        const $svg = $('#wires').empty();

        connections.forEach(function (connection) {
            const start = getPinPosition(connection.from, 'right', 0);
            const end = getPinPosition(connection.to, 'left', connection.input);

            if (!start || !end) return;

            const curveOffset = Math.max(35, Math.abs(end.x - start.x) * 0.45);
            const color = getConnectionColor(connection.from);
            const path =
                'M ' + start.x + ' ' + start.y +
                ' C ' + (start.x + curveOffset) + ' ' + start.y +
                ', ' + (end.x - curveOffset) + ' ' + end.y +
                ', ' + end.x + ' ' + end.y;

            $('<path class="wire"></path>')
                .attr('d', path)
                .css('stroke', color)
                .appendTo($svg);
        });
    }

    // --------------------------------------------------
    // 5. Connection list and status bar
    // --------------------------------------------------
    function updateStatus() {
        $('#status').text(
            'Ready · ' + components.length + ' components · ' +
            connections.length + ' connections'
        );

        if (connections.length === 0) {
            $('#connectionList').html('<b>Connections:</b> None yet');
            return;
        }

        const connectionLabels = connections.map(function (connection) {
            const source = getComponent(connection.from);
            const destination = getComponent(connection.to);

            if (!source || !destination) return '';

            return '<span class="connection-item">' +
                source.type + ' #' + source.id + ' → ' +
                destination.type + ' #' + destination.id +
                ' (Input ' + (connection.input + 1) + ')' +
            '</span>';
        }).join('');

        $('#connectionList').html('<b>Connections:</b> ' + connectionLabels);
    }

    // --------------------------------------------------
    // 6. Logic gate simulation
    // --------------------------------------------------
    function calculateGateResult(type, inputs) {
        const first = inputs[0] || 0;
        const second = inputs[1] || 0;

        switch (type) {
            case 'AND':  return first & second;
            case 'OR':   return first | second;
            case 'XOR':  return first ^ second;
            case 'NOT':  return first ? 0 : 1;
            case 'XNOR': return first === second ? 1 : 0;
            case 'NAND': return (first & second) ? 0 : 1;
            case 'NOR':  return (first | second) ? 0 : 1;
            case 'led':  return first;
            default:     return 0;
        }
    }

    function simulateCircuit() {
        // Start each simulation with the current switch values.
        components.forEach(function (component) {
            component.result = component.type === 'switch'
                ? component.value
                : 0;
        });

        // Repeated passes allow values to travel through connected gates.
        for (let pass = 0; pass < components.length + 1; pass++) {
            components.forEach(function (component) {
                if (component.type === 'switch') return;

                const inputCount = componentDefinitions[component.type].inputs;
                const inputValues = Array(inputCount).fill(0);

                connections.forEach(function (connection) {
                    if (connection.to !== component.id) return;

                    const source = getComponent(connection.from);
                    if (source) inputValues[connection.input] = source.result;
                });

                component.result = calculateGateResult(component.type, inputValues);
            });
        }

        renderCircuit();
        updateStatus();
        $('#selectionHelp').text('Simulation complete');
        showMessage('Circuit updated');
    }

    // --------------------------------------------------
    // 7. Component and pin interactions
    // --------------------------------------------------
    $('.part').on('click', function () {
        addComponent($(this).data('type'));
    });

    $workspace.on('click', '.pin.output', function (event) {
        event.stopPropagation();

        selectedOutput = Number($(this).data('node'));
        selectedComponent = selectedOutput;
        renderCircuit();
        showMessage('Now choose an input pin');
    });

    $workspace.on('click', '.pin.input', function (event) {
        event.stopPropagation();

        if (selectedOutput === null) {
            showMessage('First click an output pin');
            return;
        }

        const destinationId = Number($(this).data('node'));
        const inputIndex = Number($(this).data('pin'));

        if (destinationId === selectedOutput) {
            showMessage('Connect two different components');
            return;
        }

        // One input pin can have only one connection.
        connections = connections.filter(function (connection) {
            return !(connection.to === destinationId && connection.input === inputIndex);
        });

        connections.push({
            from: selectedOutput,
            to: destinationId,
            input: inputIndex
        });

        selectedOutput = null;
        renderCircuit();
        updateStatus();
        showMessage('Connection added');
    });

    $workspace.on('click', '[data-toggle]', function (event) {
        event.stopPropagation();

        const component = getComponent(Number($(this).data('toggle')));
        if (!component) return;

        component.value = component.value ? 0 : 1;
        simulateCircuit();
    });

    // --------------------------------------------------
    // 8. Drag components around the workspace
    // --------------------------------------------------
    $workspace.on('mousedown', '.node-head', function (event) {
        const $node = $(this).closest('.node');
        selectedComponent = Number($node.data('id'));

        dragState = {
            id: selectedComponent,
            offsetX: event.clientX - $node.position().left,
            offsetY: event.clientY - $node.position().top
        };

        renderCircuit();
        event.preventDefault();
    });

    $(document).on('mousemove', function (event) {
        if (!dragState) return;

        const component = getComponent(dragState.id);
        if (!component) return;

        component.x = Math.max(0, Math.min(
            $workspace.width() - 150,
            event.clientX - dragState.offsetX
        ));

        component.y = Math.max(0, Math.min(
            $workspace.height() - 90,
            event.clientY - dragState.offsetY
        ));

        $('.node[data-id="' + component.id + '"]')
            .css({ left: component.x, top: component.y });

        drawConnections();
    }).on('mouseup', function () {
        dragState = null;
    });

    $workspace.on('click', '.node', function (event) {
        if ($(event.target).hasClass('pin') || $(event.target).is('button')) return;

        selectedComponent = Number($(this).data('id'));
        renderCircuit();
    });

    // --------------------------------------------------
    // 9. Toolbar actions and window resize
    // --------------------------------------------------
    $('#runBtn').on('click', simulateCircuit);

    $('#clearBtn').on('click', function () {
        if (components.length === 0) return;

        components = [];
        connections = [];
        selectedComponent = null;
        selectedOutput = null;

        renderCircuit();
        updateStatus();
        $('#selectionHelp').text('Select a component or connect two pins');
        showMessage('Circuit cleared');
    });

    $(window).on('resize', drawConnections);
});